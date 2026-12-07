package config

import (
	"errors"
	"fmt"
	"net"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	Host                   string
	Port                   int
	DatabaseURL            string
	ReadTimeout            time.Duration
	WriteTimeout           time.Duration
	IdleTimeout            time.Duration
	ShutdownTimeout        time.Duration
	MaxDatabaseConns       int32
	MinDatabaseConns       int32
	LogLevel               string
	JWTSecret              string
	JWTIssuer              string
	CookieSecure           bool
	TrustedProxyCIDRs      []string
	AdminBootstrapEnabled  bool
	AdminBootstrapName     string
	AdminBootstrapEmail    string
	AdminBootstrapPassword string
	CORSAllowedOrigins     []string
	APIDocsEnabled         bool
}

func Load() (Config, error) {
	port, err := envInt("GO_BACKEND_PORT", 8082)
	if err != nil {
		return Config{}, err
	}

	readTimeout, err := envDuration("HTTP_READ_TIMEOUT", 15*time.Second)
	if err != nil {
		return Config{}, err
	}
	writeTimeout, err := envDuration("HTTP_WRITE_TIMEOUT", 15*time.Second)
	if err != nil {
		return Config{}, err
	}
	idleTimeout, err := envDuration("HTTP_IDLE_TIMEOUT", 60*time.Second)
	if err != nil {
		return Config{}, err
	}
	shutdownTimeout, err := envDuration("SHUTDOWN_TIMEOUT", 10*time.Second)
	if err != nil {
		return Config{}, err
	}
	maxConns, err := envInt32("DB_MAX_CONNS", 10)
	if err != nil {
		return Config{}, err
	}
	minConns, err := envInt32("DB_MIN_CONNS", 0)
	if err != nil {
		return Config{}, err
	}
	cookieSecure, err := envBool("COOKIE_SECURE", false)
	if err != nil {
		return Config{}, err
	}
	adminBootstrap, err := envBool("ADMIN_BOOTSTRAP_ENABLED", false)
	if err != nil {
		return Config{}, err
	}
	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = os.Getenv("GO_JWT_SECRET")
	}
	if secret == "" && os.Getenv("GO_ALLOW_INSECURE_NO_JWT") != "true" {
		return Config{}, errors.New("JWT_SECRET or GO_JWT_SECRET must be configured")
	}
	if len(secret) > 0 && len([]byte(secret)) < 32 {
		return Config{}, errors.New("JWT secret must contain at least 32 bytes")
	}
	trustedProxyCIDRs := []string{}
	if value := os.Getenv("TRUSTED_PROXY_CIDRS"); value != "" {
		for _, item := range splitAndTrim(value) {
			trustedProxyCIDRs = append(trustedProxyCIDRs, item)
		}
	}
	corsOrigins := []string{
		"http://localhost:8080",
		"http://localhost:5173",
		"http://127.0.0.1:8080",
		"http://127.0.0.1:5173",
	}
	if value := os.Getenv("CORS_ALLOWED_ORIGINS"); value != "" {
		corsOrigins = splitAndTrim(value)
	}
	apiDocsEnabled, err := envBool("API_DOCS_ENABLED", true)
	if err != nil {
		return Config{}, err
	}
	environment := strings.ToLower(envOr("GO_ENVIRONMENT", "dev"))
	if environment == "prod" || environment == "production" {
		apiDocsEnabled = false
	}

	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		databaseURL = os.Getenv("GO_DATABASE_URL")
	}
	if databaseURL == "" {
		host := envOr("DB_HOST", "127.0.0.1")
		portValue := envOr("DB_PORT", "5432")
		name := envOr("POSTGRES_DB", "braganca_tech")
		user := envOr("POSTGRES_USER", "braganca")
		password := os.Getenv("POSTGRES_PASSWORD")
		databaseURL = (&url.URL{
			Scheme:   "postgres",
			User:     url.UserPassword(user, password),
			Host:     net.JoinHostPort(host, portValue),
			Path:     "/" + name,
			RawQuery: "sslmode=disable",
		}).String()
	}

	cfg := Config{
		Host:                   envOr("GO_BACKEND_HOST", "0.0.0.0"),
		Port:                   port,
		DatabaseURL:            databaseURL,
		ReadTimeout:            readTimeout,
		WriteTimeout:           writeTimeout,
		IdleTimeout:            idleTimeout,
		ShutdownTimeout:        shutdownTimeout,
		MaxDatabaseConns:       maxConns,
		MinDatabaseConns:       minConns,
		LogLevel:               envOr("LOG_LEVEL", "info"),
		JWTSecret:              secret,
		JWTIssuer:              envOr("JWT_ISSUER", "braganca-tech"),
		CookieSecure:           cookieSecure,
		TrustedProxyCIDRs:      trustedProxyCIDRs,
		AdminBootstrapEnabled:  adminBootstrap,
		AdminBootstrapName:     os.Getenv("ADMIN_BOOTSTRAP_NAME"),
		AdminBootstrapEmail:    os.Getenv("ADMIN_BOOTSTRAP_EMAIL"),
		AdminBootstrapPassword: os.Getenv("ADMIN_BOOTSTRAP_PASSWORD"),
		CORSAllowedOrigins:     corsOrigins,
		APIDocsEnabled:         apiDocsEnabled,
	}

	if cfg.Port < 1 || cfg.Port > 65535 {
		return Config{}, errors.New("GO_BACKEND_PORT must be between 1 and 65535")
	}
	if cfg.MaxDatabaseConns < 1 || cfg.MinDatabaseConns < 0 || cfg.MinDatabaseConns > cfg.MaxDatabaseConns {
		return Config{}, errors.New("database connection limits are invalid")
	}
	return cfg, nil
}

func envOr(name, fallback string) string {
	if value := os.Getenv(name); value != "" {
		return value
	}
	return fallback
}

func envInt(name string, fallback int) (int, error) {
	value := os.Getenv(name)
	if value == "" {
		return fallback, nil
	}
	parsed, err := strconv.Atoi(value)
	if err != nil {
		return 0, fmt.Errorf("%s must be an integer: %w", name, err)
	}
	return parsed, nil
}

func envInt32(name string, fallback int32) (int32, error) {
	value := os.Getenv(name)
	if value == "" {
		return fallback, nil
	}
	parsed, err := strconv.ParseInt(value, 10, 32)
	if err != nil {
		return 0, fmt.Errorf("%s must be an integer: %w", name, err)
	}
	return int32(parsed), nil
}

func envDuration(name string, fallback time.Duration) (time.Duration, error) {
	value := os.Getenv(name)
	if value == "" {
		return fallback, nil
	}
	parsed, err := time.ParseDuration(value)
	if err != nil {
		return 0, fmt.Errorf("%s must be a duration: %w", name, err)
	}
	if parsed <= 0 {
		return 0, fmt.Errorf("%s must be greater than zero", name)
	}
	return parsed, nil
}

func envBool(name string, fallback bool) (bool, error) {
	value := os.Getenv(name)
	if value == "" {
		return fallback, nil
	}
	parsed, err := strconv.ParseBool(value)
	if err != nil {
		return false, fmt.Errorf("%s must be true or false: %w", name, err)
	}
	return parsed, nil
}

func splitAndTrim(value string) []string {
	parts := []string{}
	for _, item := range split(value, ",") {
		item = trim(item)
		if item != "" {
			parts = append(parts, item)
		}
	}
	return parts
}

func split(value, separator string) []string {
	result := []string{}
	start := 0
	for i := 0; i+len(separator) <= len(value); i++ {
		if value[i:i+len(separator)] == separator {
			result = append(result, value[start:i])
			start = i + len(separator)
			i += len(separator) - 1
		}
	}
	result = append(result, value[start:])
	return result
}

func trim(value string) string {
	for len(value) > 0 && (value[0] == ' ' || value[0] == '\t' || value[0] == '\r' || value[0] == '\n') {
		value = value[1:]
	}
	for len(value) > 0 && (value[len(value)-1] == ' ' || value[len(value)-1] == '\t' || value[len(value)-1] == '\r' || value[len(value)-1] == '\n') {
		value = value[:len(value)-1]
	}
	return value
}
