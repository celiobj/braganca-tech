package main

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"braganca-tech/backend-go/internal/config"
	"braganca-tech/backend-go/internal/database"
	"braganca-tech/backend-go/internal/handler"
	"braganca-tech/backend-go/internal/middleware"
	repository "braganca-tech/backend-go/internal/repository"
	dbgen "braganca-tech/backend-go/internal/repository/db"
	"braganca-tech/backend-go/internal/security"
	"braganca-tech/backend-go/migrations"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"go.uber.org/zap"
	"golang.org/x/crypto/bcrypt"
)

func bootstrapAdmin(ctx context.Context, cfg config.Config, pool *pgxpool.Pool, logger *zap.Logger) error {
	if !cfg.AdminBootstrapEnabled {
		return nil
	}
	users := repository.NewUserRepository(pool)
	exists, err := users.ActiveAdminExists(ctx)
	if err != nil {
		return err
	}
	if exists {
		logger.Info("Admin bootstrap skipped because an active administrator already exists")
		return nil
	}
	name := strings.TrimSpace(cfg.AdminBootstrapName)
	email := strings.ToLower(strings.TrimSpace(cfg.AdminBootstrapEmail))
	password := cfg.AdminBootstrapPassword
	if name == "" || len(name) > 100 ||
		len(email) > 180 || !strings.Contains(email, "@") ||
		len(password) < 12 || len([]byte(password)) > 72 {
		return errors.New("admin bootstrap requires name, valid email and password of 12 to 72 UTF-8 bytes")
	}
	emailExists, err := users.EmailExistsIgnoreCase(ctx, email)
	if err != nil {
		return err
	}
	if emailExists {
		return errors.New("admin bootstrap email already belongs to an existing account")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), 12)
	if err != nil {
		return err
	}
	_, err = users.Create(ctx, dbgen.CreateUserParams{
		Name: name, Email: email, Password: string(hash), Role: "ADMIN",
	})
	return err
}

func main() {
	cfg, err := config.Load()
	if err != nil {
		fmt.Fprintf(os.Stderr, "configuration error: %v\n", err)
		os.Exit(1)
	}

	logger, err := zap.NewProduction()
	if err != nil {
		fmt.Fprintf(os.Stderr, "logger initialization error: %v\n", err)
		os.Exit(1)
	}
	defer logger.Sync()

	ginMode := gin.ReleaseMode
	if cfg.LogLevel == "debug" {
		ginMode = gin.DebugMode
	}
	gin.SetMode(ginMode)

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	postgres, err := database.Connect(ctx, cfg)
	if err != nil {
		logger.Warn("PostgreSQL connection not established; health check will report DOWN", zap.Error(err))
	} else if err := migrations.Run(ctx, postgres.Pool); err != nil {
		logger.Fatal("Database migration failed", zap.Error(err))
	}
	defer func() {
		if postgres != nil {
			postgres.Close()
		}
	}()

	engine := gin.New()
	engine.Use(middleware.Recovery(logger), gin.Logger())
	engine.Use(security.CORSMiddleware(cfg.CORSAllowedOrigins))
	limiter := security.NewRateLimiter(50_000)
	engine.Use(security.RateLimitMiddleware(limiter, cfg.TrustedProxyCIDRs))
	if len(cfg.TrustedProxyCIDRs) > 0 {
		if err := engine.SetTrustedProxies(cfg.TrustedProxyCIDRs); err != nil {
			logger.Fatal("Invalid trusted proxy CIDRs", zap.Error(err))
		}
	} else {
		engine.SetTrustedProxies(nil)
	}
	csrfStore := security.NewCSRFStore()
	engine.Use(security.CSRFMiddleware(csrfStore))
	jwtManager := security.NewJWTManager(cfg.JWTSecret, cfg.JWTIssuer)

	var poolHandler = handler.HealthHandler{}
	if postgres != nil {
		poolHandler.Pool = postgres.Pool
	}
	engine.GET("/actuator/health", poolHandler.Health)
	engine.GET("/api/status", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"application": "BRAGANCA TECH",
			"status":      "operational",
		})
	})
	if cfg.APIDocsEnabled {
		handler.RegisterDocs(engine)
	}
	if postgres != nil {
		if err := bootstrapAdmin(ctx, cfg, postgres.Pool, logger); err != nil {
			logger.Fatal("Admin bootstrap failed", zap.Error(err))
		}
		api := handler.NewAPIWithRepositories(
			repository.NewProjectRepository(postgres.Pool),
			repository.NewTechnologyRepository(postgres.Pool),
			repository.NewServiceRepository(postgres.Pool),
			repository.NewExperienceRepository(postgres.Pool),
			repository.NewContactRepository(postgres.Pool),
			repository.NewProfileRepository(postgres.Pool),
			repository.NewDashboardRepository(postgres.Pool),
		)
		publicAPI := engine.Group("/api/public")
		publicAPI.GET("/profile", api.GetProfile)
		publicAPI.GET("/projects", api.GetProjects)
		publicAPI.GET("/projects/featured", api.GetFeaturedProjects)
		publicAPI.GET("/projects/:id", api.GetProject)
		publicAPI.GET("/technologies", api.GetTechnologies)
		publicAPI.GET("/services", api.GetServices)
		publicAPI.GET("/experiences", api.GetExperiences)
		publicAPI.POST("/contacts", api.CreateContact)

		users := repository.NewUserRepository(postgres.Pool)
		authHandler := handler.NewAuthHandler(users, jwtManager, csrfStore, cfg.CookieSecure)
		authAPI := engine.Group("/api/auth")
		authAPI.GET("/csrf", authHandler.CSRF)
		authAPI.POST("/login", authHandler.Login)
		authAPI.GET("/me", security.AuthMiddleware(jwtManager), authHandler.Me)
		authAPI.POST("/refresh", security.AuthMiddleware(jwtManager), authHandler.Refresh)
		authAPI.POST("/logout", authHandler.Logout)

		adminAPI := engine.Group("/api/admin", security.AuthMiddleware(jwtManager))
		adminAPI.GET("/dashboard", api.GetDashboard)
		adminAPI.GET("/projects", api.GetAdminProjects)
		adminAPI.POST("/projects", api.CreateAdminProject)
		adminAPI.PUT("/projects/:id", api.UpdateAdminProject)
		adminAPI.DELETE("/projects/:id", api.DeleteAdminProject)
		adminAPI.GET("/technologies", api.GetAdminTechnologies)
		adminAPI.POST("/technologies", api.CreateAdminTechnology)
		adminAPI.PUT("/technologies/:id", api.UpdateAdminTechnology)
		adminAPI.DELETE("/technologies/:id", api.DeleteAdminTechnology)
		adminAPI.GET("/services", api.GetAdminServices)
		adminAPI.POST("/services", api.CreateAdminService)
		adminAPI.PUT("/services/:id", api.UpdateAdminService)
		adminAPI.DELETE("/services/:id", api.DeleteAdminService)
		adminAPI.GET("/experiences", api.GetAdminExperiences)
		adminAPI.POST("/experiences", api.CreateAdminExperience)
		adminAPI.PUT("/experiences/:id", api.UpdateAdminExperience)
		adminAPI.DELETE("/experiences/:id", api.DeleteAdminExperience)
		adminAPI.PUT("/profile", api.UpdateAdminProfile)
		adminAPI.GET("/contacts", api.GetAdminContacts)
		adminAPI.PUT("/contacts/:id/read", api.MarkAdminContactRead)
		adminAPI.DELETE("/contacts/:id", api.DeleteAdminContact)
	}

	server := &http.Server{
		Addr:         fmt.Sprintf("%s:%d", cfg.Host, cfg.Port),
		Handler:      engine,
		ReadTimeout:  cfg.ReadTimeout,
		WriteTimeout: cfg.WriteTimeout,
		IdleTimeout:  cfg.IdleTimeout,
	}

	serverErrors := make(chan error, 1)
	go func() {
		logger.Info("Go backend starting",
			zap.String("address", server.Addr),
			zap.Int("port", cfg.Port))
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			serverErrors <- err
		}
	}()

	shutdownSignals := make(chan os.Signal, 1)
	signal.Notify(shutdownSignals, syscall.SIGINT, syscall.SIGTERM)

	select {
	case err := <-serverErrors:
		logger.Fatal("HTTP server stopped", zap.Error(err))
	case <-shutdownSignals:
		logger.Info("graceful shutdown initiated")
	}

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), cfg.ShutdownTimeout)
	defer shutdownCancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		logger.Error("graceful shutdown failed", zap.Error(err))
		if err := server.Close(); err != nil {
			logger.Error("forced server close failed", zap.Error(err))
		}
	}
	logger.Info("Go backend stopped")
}
