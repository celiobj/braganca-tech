package migrations

import "testing"

func TestFlywayChecksumMatchesExistingHistory(t *testing.T) {
	tests := []struct {
		name     string
		content  string
		checksum int32
	}{
		{
			name:     "V1 schema",
			content:  mustReadMigration(t, "sql/V1__create_initial_schema.sql"),
			checksum: -1412279309,
		},
		{
			name:     "V2 seed",
			content:  mustReadMigration(t, "sql/V2__seed_initial_data.sql"),
			checksum: 250777848,
		},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			if got := flywayChecksum([]byte(test.content)); got != test.checksum {
				t.Fatalf("expected Flyway checksum %d, got %d", test.checksum, got)
			}
		})
	}
}

func TestLoadEmbeddedMigrations(t *testing.T) {
	items, err := loadMigrations()
	if err != nil {
		t.Fatalf("load embedded migrations: %v", err)
	}
	if len(items) != 2 {
		t.Fatalf("expected two preserved migrations, got %d", len(items))
	}
	if items[0].version != "1" || items[0].description != "create initial schema" {
		t.Fatalf("unexpected first migration metadata: %+v", items[0])
	}
	if items[1].version != "2" || items[1].description != "seed initial data" {
		t.Fatalf("unexpected second migration metadata: %+v", items[1])
	}
}

func mustReadMigration(t *testing.T, name string) string {
	t.Helper()
	content, err := migrationFiles.ReadFile(name)
	if err != nil {
		t.Fatalf("read embedded migration %s: %v", name, err)
	}
	return string(content)
}
