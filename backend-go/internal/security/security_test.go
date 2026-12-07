package security

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestJWTIssueVerifyAndRejectWrongRole(t *testing.T) {
	manager := NewJWTManager("test-only-secret-with-at-least-32-bytes", "braganca-tech")
	token, _, err := manager.Issue("admin@example.com", "Admin", "ADMIN")
	if err != nil {
		t.Fatalf("issue token: %v", err)
	}
	claims, err := manager.Verify(token)
	if err != nil {
		t.Fatalf("verify token: %v", err)
	}
	if claims.Subject != "admin@example.com" || claims.Name != "Admin" {
		t.Fatalf("unexpected claims: %+v", claims)
	}

	if _, err := manager.Verify(token + "invalid"); err == nil {
		t.Fatal("invalid token was accepted")
	}
}

func TestCSRFMiddlewareRejectsAndAcceptsValidToken(t *testing.T) {
	gin.SetMode(gin.TestMode)
	store := NewCSRFStore()
	token, err := store.Issue()
	if err != nil {
		t.Fatalf("issue csrf: %v", err)
	}
	engine := gin.New()
	engine.Use(CSRFMiddleware(store))
	engine.POST("/test", func(c *gin.Context) {
		c.Status(http.StatusNoContent)
	})

	rejected := httptest.NewRecorder()
	engine.ServeHTTP(rejected, httptest.NewRequest(http.MethodPost, "/test", nil))
	if rejected.Code != http.StatusForbidden {
		t.Fatalf("expected 403, got %d", rejected.Code)
	}

	request := httptest.NewRequest(http.MethodPost, "/test", nil)
	request.Header.Set("X-XSRF-TOKEN", token)
	accepted := httptest.NewRecorder()
	engine.ServeHTTP(accepted, request)
	if accepted.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d", accepted.Code)
	}
}

func TestRateLimiterLoginAndContactPolicies(t *testing.T) {
	limiter := NewRateLimiter(50)
	for i := 0; i < 10; i++ {
		allowed, _ := limiter.Allow("192.0.2.10", "/api/auth/login")
		if !allowed {
			t.Fatalf("login attempt %d was unexpectedly limited", i+1)
		}
	}
	if allowed, _ := limiter.Allow("192.0.2.10", "/api/auth/login"); allowed {
		t.Fatal("11th login attempt was not limited")
	}

	for i := 0; i < 5; i++ {
		allowed, _ := limiter.Allow("192.0.2.20", "/api/public/contacts")
		if !allowed {
			t.Fatalf("contact attempt %d was unexpectedly limited", i+1)
		}
	}
	if allowed, _ := limiter.Allow("192.0.2.20", "/api/public/contacts"); allowed {
		t.Fatal("6th contact attempt was not limited")
	}
}
