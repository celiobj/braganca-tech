package repository

import (
	"context"
	"os"
	"testing"

	dbgen "braganca-tech/backend-go/internal/repository/db"

	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

func text(value string) pgtype.Text {
	if value == "" {
		return pgtype.Text{}
	}
	return pgtype.Text{String: value, Valid: true}
}

func setupTestPool(t *testing.T) *pgxpool.Pool {
	t.Helper()
	databaseURL := os.Getenv("TEST_DATABASE_URL")
	if databaseURL == "" {
		t.Skip("TEST_DATABASE_URL is not configured")
	}
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		t.Fatalf("connect test database: %v", err)
	}
	t.Cleanup(pool.Close)

	schema, err := os.ReadFile("../../sql/schema.sql")
	if err != nil {
		t.Fatalf("read test schema: %v", err)
	}
	_, err = pool.Exec(ctx, `
		DROP TABLE IF EXISTS project_technologies, contacts, experiences, services, technologies,
			projects, profile, users CASCADE;
	`)
	if err != nil {
		t.Fatalf("reset test schema: %v", err)
	}
	if _, err := pool.Exec(ctx, string(schema)); err != nil {
		t.Fatalf("apply test schema: %v", err)
	}
	return pool
}

func TestProjectTechnologyTransactionAndOrdering(t *testing.T) {
	pool := setupTestPool(t)
	ctx := context.Background()

	technologies := NewTechnologyRepository(pool)
	projects := NewProjectRepository(pool)

	goTech, err := technologies.Create(ctx, dbgen.CreateTechnologyParams{
		Name: "Go", Category: "Backend", Icon: text("go"), DisplayOrder: 1, Active: true,
	})
	if err != nil {
		t.Fatalf("create technology: %v", err)
	}

	project, err := projects.Create(ctx, dbgen.CreateProjectParams{
		Title: "API", Description: "API migrada", DetailedDescription: text("Detalhes"),
		ImageUrl: text(""), GithubUrl: text(""), DemoUrl: text(""),
		Category: text("Backend"), Featured: true, DisplayOrder: 1, Active: true,
	}, []int64{goTech.ID})
	if err != nil {
		t.Fatalf("create project: %v", err)
	}

	linked, err := projects.Technologies(ctx, project.ID)
	if err != nil {
		t.Fatalf("list project technologies: %v", err)
	}
	if len(linked) != 1 || linked[0].ID != goTech.ID {
		t.Fatalf("unexpected project technologies: %+v", linked)
	}

	public, err := projects.Public(ctx)
	if err != nil {
		t.Fatalf("list public projects: %v", err)
	}
	if len(public) != 1 {
		t.Fatalf("expected one public project, got %d", len(public))
	}

	featured, err := projects.Featured(ctx)
	if err != nil {
		t.Fatalf("list featured projects: %v", err)
	}
	if len(featured) != 1 {
		t.Fatalf("expected one featured project, got %d", len(featured))
	}
}

func TestContactPaginationMarkReadAndDashboardCounts(t *testing.T) {
	pool := setupTestPool(t)
	ctx := context.Background()

	contacts := NewContactRepository(pool)
	for _, name := range []string{"Primeira", "Segunda"} {
		_, err := contacts.Create(ctx, dbgen.CreateContactParams{
			Name: name, Email: name + "@example.com", Subject: "Teste", Message: "Mensagem",
		})
		if err != nil {
			t.Fatalf("create contact: %v", err)
		}
	}

	page, err := contacts.Admin(ctx, 1, 0)
	if err != nil {
		t.Fatalf("paginate contacts: %v", err)
	}
	if len(page) != 1 {
		t.Fatalf("expected one contact in page, got %d", len(page))
	}

	read, err := contacts.MarkRead(ctx, page[0].ID)
	if err != nil {
		t.Fatalf("mark contact read: %v", err)
	}
	if !read.Read {
		t.Fatal("contact was not marked read")
	}

	dashboard := NewDashboardRepository(pool)
	counts, err := dashboard.Counts(ctx)
	if err != nil {
		t.Fatalf("get dashboard counts: %v", err)
	}
	if counts.Messages != 2 || counts.UnreadMessages != 1 {
		t.Fatalf("unexpected dashboard counts: %+v", counts)
	}
}

func TestProfileUpsertAndUserLookup(t *testing.T) {
	pool := setupTestPool(t)
	ctx := context.Background()

	profiles := NewProfileRepository(pool)
	profile, err := profiles.Upsert(ctx, dbgen.UpsertProfileParams{
		CompanyName: "BRAGANÇA TECH", Slogan: "Slogan",
		Description: text("Descrição"), About: text("Sobre"),
		Email: text("contato@example.com"), Phone: text(""),
		LinkedinUrl: text(""), GithubUrl: text(""), LogoUrl: text(""),
	})
	if err != nil {
		t.Fatalf("upsert profile: %v", err)
	}
	loaded, err := profiles.Get(ctx, profile.ID)
	if err != nil {
		t.Fatalf("get profile: %v", err)
	}
	if loaded.CompanyName != "BRAGANÇA TECH" {
		t.Fatalf("unexpected profile: %+v", loaded)
	}

	users := NewUserRepository(pool)
	_, err = pool.Exec(ctx, `
		INSERT INTO users (name, email, password, role, active)
		VALUES ('Admin', 'admin@example.com', 'bcrypt-hash', 'ADMIN', TRUE)
	`)
	if err != nil {
		t.Fatalf("insert test user: %v", err)
	}
	user, err := users.ByEmail(ctx, "ADMIN@EXAMPLE.COM")
	if err != nil {
		t.Fatalf("lookup user ignoring case: %v", err)
	}
	if user.Email != "admin@example.com" {
		t.Fatalf("unexpected user email: %s", user.Email)
	}
	exists, err := users.ActiveAdminExists(ctx)
	if err != nil || !exists {
		t.Fatalf("active admin existence: exists=%v err=%v", exists, err)
	}
}
