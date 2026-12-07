package config

import (
	"net/url"
	"testing"
	"time"
)

func TestLoadDefaultsToIndependentPort(t *testing.T) {
	t.Setenv("GO_BACKEND_PORT", "")
	t.Setenv("DATABASE_URL", "")
	t.Setenv("GO_DATABASE_URL", "")
	t.Setenv("POSTGRES_PASSWORD", "test")
	t.Setenv("JWT_SECRET", "test-only-secret-with-at-least-32-bytes")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}
	if cfg.Port != 8082 {
		t.Fatalf("expected independent default port 8082, got %d", cfg.Port)
	}
	if cfg.ReadTimeout != 15*time.Second {
		t.Fatalf("unexpected read timeout: %s", cfg.ReadTimeout)
	}
}

func TestLoadRejectsInvalidPort(t *testing.T) {
	t.Setenv("GO_BACKEND_PORT", "70000")
	t.Setenv("JWT_SECRET", "test-only-secret-with-at-least-32-bytes")

	if _, err := Load(); err == nil {
		t.Fatal("expected invalid port error")
	}
}

func TestLoadDisablesDocsInProduction(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-only-secret-with-at-least-32-bytes")
	t.Setenv("GO_ENVIRONMENT", "prod")
	t.Setenv("GO_BACKEND_PORT", "")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}
	if cfg.APIDocsEnabled {
		t.Fatal("API documentation must be disabled in production")
	}
}

func TestLoadIncludesLocalFrontendOrigins(t *testing.T) {
	t.Setenv("JWT_SECRET", "test-only-secret-with-at-least-32-bytes")
	t.Setenv("CORS_ALLOWED_ORIGINS", "")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}
	found := false
	for _, origin := range cfg.CORSAllowedOrigins {
		if origin == "http://127.0.0.1:5173" {
			found = true
			break
		}
	}
	if !found {
		t.Fatal("127.0.0.1 local frontend origin is missing")
	}
}

func TestLoadEscapesPostgresCredentialsInFallbackURL(t *testing.T) {
	t.Setenv("DATABASE_URL", "")
	t.Setenv("GO_DATABASE_URL", "")
	t.Setenv("DB_HOST", "postgres.internal")
	t.Setenv("DB_PORT", "5432")
	t.Setenv("POSTGRES_DB", "braganca_tech")
	t.Setenv("POSTGRES_USER", "db@user")
	t.Setenv("POSTGRES_PASSWORD", "p@ss:/?#%")
	t.Setenv("JWT_SECRET", "test-only-secret-with-at-least-32-bytes")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}

	parsed, err := url.Parse(cfg.DatabaseURL)
	if err != nil {
		t.Fatalf("database URL is invalid: %v", err)
	}
	username := parsed.User.Username()
	password, ok := parsed.User.Password()
	if !ok || username != "db@user" || password != "p@ss:/?#%" {
		t.Fatalf("database credentials were not preserved in the parsed URL")
	}
}
