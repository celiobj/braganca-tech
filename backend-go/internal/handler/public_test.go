package handler

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestContactValidationResponse(t *testing.T) {
	gin.SetMode(gin.TestMode)
	engine := gin.New()
	api := &API{}
	engine.POST("/api/public/contacts", api.CreateContact)

	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodPost, "/api/public/contacts",
		strings.NewReader(`{"name":"","email":"invalid","subject":"","message":""}`))
	request.Header.Set("Content-Type", "application/json")
	engine.ServeHTTP(recorder, request)

	if recorder.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, recorder.Code)
	}
	body := recorder.Body.String()
	if !strings.Contains(body, "VALIDATION_ERROR") {
		t.Fatalf("unexpected validation response: %s", body)
	}
}
