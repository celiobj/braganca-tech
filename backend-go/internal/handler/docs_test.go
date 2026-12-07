package handler

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestDocumentationRoutes(t *testing.T) {
	gin.SetMode(gin.TestMode)
	engine := gin.New()
	RegisterDocs(engine)

	openAPI := httptest.NewRecorder()
	engine.ServeHTTP(openAPI, httptest.NewRequest(http.MethodGet, "/api-docs", nil))
	if openAPI.Code != http.StatusOK {
		t.Fatalf("expected openapi 200, got %d", openAPI.Code)
	}
	if !strings.Contains(openAPI.Body.String(), "BRAGANÇA TECH API") {
		t.Fatalf("unexpected openapi response: %s", openAPI.Body.String())
	}
	for _, path := range []string{
		"/api/admin/projects/{id}",
		"/api/admin/technologies/{id}",
		"/api/admin/services/{id}",
		"/api/admin/experiences/{id}",
		"/api/admin/profile",
		"/api/admin/contacts/{id}/read",
	} {
		if !strings.Contains(openAPI.Body.String(), path) {
			t.Errorf("OpenAPI document is missing %s", path)
		}
	}

	swagger := httptest.NewRecorder()
	engine.ServeHTTP(swagger, httptest.NewRequest(http.MethodGet, "/swagger-ui.html", nil))
	if swagger.Code != http.StatusOK {
		t.Fatalf("expected swagger 200, got %d", swagger.Code)
	}
	if !strings.Contains(swagger.Body.String(), "SwaggerUIBundle") {
		t.Fatalf("unexpected swagger response: %s", swagger.Body.String())
	}
}
