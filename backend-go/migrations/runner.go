package migrations

import (
	"context"
	"embed"
	"fmt"
	"hash/crc32"
	"io/fs"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

//go:embed sql/*.sql
var migrationFiles embed.FS

const advisoryLockID int64 = 1112688711

var migrationFilename = regexp.MustCompile(`^V([0-9]+)__([a-z0-9_]+)\.sql$`)

type migration struct {
	version     string
	order       int
	description string
	script      string
	checksum    int32
	sql         string
}

type appliedMigration struct {
	description string
	script      string
	checksum    pgtype.Int4
}

func Run(ctx context.Context, pool *pgxpool.Pool) (err error) {
	conn, err := pool.Acquire(ctx)
	if err != nil {
		return fmt.Errorf("acquire connection for migrations: %w", err)
	}
	defer conn.Release()

	if _, err := conn.Exec(ctx, "SELECT pg_advisory_lock($1)", advisoryLockID); err != nil {
		return fmt.Errorf("lock schema migrations: %w", err)
	}
	defer func() {
		unlockCtx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()
		if _, unlockErr := conn.Exec(unlockCtx, "SELECT pg_advisory_unlock($1)", advisoryLockID); unlockErr != nil && err == nil {
			err = fmt.Errorf("unlock schema migrations: %w", unlockErr)
		}
	}()

	if err := ensureHistoryTable(ctx, conn); err != nil {
		return err
	}
	migrations, err := loadMigrations()
	if err != nil {
		return err
	}
	applied, err := loadAppliedMigrations(ctx, conn)
	if err != nil {
		return err
	}

	knownVersions := make(map[string]struct{}, len(migrations))
	for _, current := range migrations {
		knownVersions[current.version] = struct{}{}
		record, exists := applied[current.version]
		if exists {
			if record.description != current.description || record.script != current.script ||
				!record.checksum.Valid || record.checksum.Int32 != current.checksum {
				return fmt.Errorf("Flyway migration V%s does not match the recorded history", current.version)
			}
			continue
		}
		for version := range applied {
			previousOrder, parseErr := strconv.Atoi(version)
			if parseErr != nil || previousOrder > current.order {
				return fmt.Errorf("Flyway migration V%s is missing before an already-applied later version", current.version)
			}
		}
		if err := applyMigration(ctx, conn, current); err != nil {
			return err
		}
		applied[current.version] = appliedMigration{
			description: current.description,
			script:      current.script,
			checksum:    pgtype.Int4{Int32: current.checksum, Valid: true},
		}
	}
	for version := range applied {
		if _, exists := knownVersions[version]; !exists {
			return fmt.Errorf("Flyway history contains unsupported migration version %q", version)
		}
	}
	return nil
}

func ensureHistoryTable(ctx context.Context, conn *pgxpool.Conn) error {
	var exists bool
	if err := conn.QueryRow(ctx, "SELECT to_regclass('public.flyway_schema_history') IS NOT NULL").Scan(&exists); err != nil {
		return fmt.Errorf("inspect Flyway history table: %w", err)
	}
	if exists {
		return nil
	}
	_, err := conn.Exec(ctx, `
		CREATE TABLE public.flyway_schema_history (
			installed_rank integer NOT NULL PRIMARY KEY,
			version varchar(50),
			description varchar(200) NOT NULL,
			type varchar(20) NOT NULL,
			script varchar(1000) NOT NULL,
			checksum integer,
			installed_by varchar(100) NOT NULL,
			installed_on timestamp without time zone NOT NULL DEFAULT now(),
			execution_time integer NOT NULL,
			success boolean NOT NULL
		);
		CREATE INDEX flyway_schema_history_s_idx
			ON public.flyway_schema_history (success);
	`)
	if err != nil {
		return fmt.Errorf("create Flyway history table: %w", err)
	}
	return nil
}

func loadMigrations() ([]migration, error) {
	files, err := fs.ReadDir(migrationFiles, "sql")
	if err != nil {
		return nil, fmt.Errorf("read embedded SQL migrations: %w", err)
	}
	result := make([]migration, 0, len(files))
	for _, file := range files {
		if file.IsDir() {
			continue
		}
		match := migrationFilename.FindStringSubmatch(file.Name())
		if match == nil {
			return nil, fmt.Errorf("invalid SQL migration filename %q", file.Name())
		}
		order, err := strconv.Atoi(match[1])
		if err != nil {
			return nil, fmt.Errorf("parse SQL migration version %q: %w", file.Name(), err)
		}
		content, err := migrationFiles.ReadFile("sql/" + file.Name())
		if err != nil {
			return nil, fmt.Errorf("read SQL migration %q: %w", file.Name(), err)
		}
		result = append(result, migration{
			version:     match[1],
			order:       order,
			description: strings.ReplaceAll(match[2], "_", " "),
			script:      file.Name(),
			checksum:    flywayChecksum(content),
			sql:         string(content),
		})
	}
	if len(result) == 0 {
		return nil, fmt.Errorf("no embedded SQL migrations found")
	}
	sort.Slice(result, func(i, j int) bool {
		return result[i].order < result[j].order
	})
	for i := 1; i < len(result); i++ {
		if result[i-1].order == result[i].order {
			return nil, fmt.Errorf("duplicate SQL migration version %d", result[i].order)
		}
	}
	return result, nil
}

func flywayChecksum(content []byte) int32 {
	source := strings.TrimPrefix(string(content), "\uFEFF")
	source = strings.ReplaceAll(source, "\r\n", "\n")
	source = strings.ReplaceAll(source, "\r", "\n")
	lines := strings.Split(source, "\n")
	return int32(crc32.ChecksumIEEE([]byte(strings.Join(lines, ""))))
}

func loadAppliedMigrations(ctx context.Context, conn *pgxpool.Conn) (map[string]appliedMigration, error) {
	rows, err := conn.Query(ctx, `
		SELECT version, description, script, checksum, success
		FROM public.flyway_schema_history
		ORDER BY installed_rank
	`)
	if err != nil {
		return nil, fmt.Errorf("read Flyway history: %w", err)
	}
	defer rows.Close()

	applied := make(map[string]appliedMigration)
	for rows.Next() {
		var version pgtype.Text
		var record appliedMigration
		var success bool
		if err := rows.Scan(&version, &record.description, &record.script, &record.checksum, &success); err != nil {
			return nil, fmt.Errorf("scan Flyway history: %w", err)
		}
		if !success {
			return nil, fmt.Errorf("Flyway history contains an unsuccessful migration")
		}
		if !version.Valid {
			continue
		}
		if _, duplicate := applied[version.String]; duplicate {
			return nil, fmt.Errorf("Flyway history contains duplicate version %q", version.String)
		}
		applied[version.String] = record
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate Flyway history: %w", err)
	}
	return applied, nil
}

func applyMigration(ctx context.Context, conn *pgxpool.Conn, current migration) error {
	tx, err := conn.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin Flyway migration V%s: %w", current.version, err)
	}
	defer tx.Rollback(ctx)

	started := time.Now()
	if _, err := tx.Exec(ctx, current.sql); err != nil {
		return fmt.Errorf("execute Flyway migration V%s: %w", current.version, err)
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO public.flyway_schema_history
			(installed_rank, version, description, type, script, checksum, installed_by, execution_time, success)
		SELECT COALESCE(MAX(installed_rank), 0) + 1, $1, $2, 'SQL', $3, $4,
			current_user, $5, TRUE
		FROM public.flyway_schema_history
	`, current.version, current.description, current.script, current.checksum, int32(time.Since(started).Milliseconds()))
	if err != nil {
		return fmt.Errorf("record Flyway migration V%s: %w", current.version, err)
	}
	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit Flyway migration V%s: %w", current.version, err)
	}
	return nil
}
