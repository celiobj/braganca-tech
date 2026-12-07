package handler

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"braganca-tech/backend-go/internal/model"
	"braganca-tech/backend-go/internal/repository"
	"braganca-tech/backend-go/internal/security"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"golang.org/x/crypto/bcrypt"
)

type AuthHandler struct {
	users   *repository.UserRepository
	manager *security.JWTManager
	store   *security.CSRFStore
	secure  bool
}

func NewAuthHandler(users *repository.UserRepository, manager *security.JWTManager, store *security.CSRFStore, secure bool) *AuthHandler {
	return &AuthHandler{users: users, manager: manager, store: store, secure: secure}
}

func (h *AuthHandler) CSRF(c *gin.Context) {
	token, err := h.store.Issue()
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	http.SetCookie(c.Writer, &http.Cookie{
		Name: "XSRF-TOKEN", Value: token, Path: "/", MaxAge: 1800,
		Secure: h.secure, HttpOnly: false, SameSite: http.SameSiteStrictMode,
	})
	c.JSON(http.StatusOK, model.CSRFResponse{Token: token})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var request model.LoginRequest
	if !bindJSON(c, &request) {
		return
	}
	if len([]byte(request.Password)) > 72 {
		writeError(c, http.StatusUnauthorized, "UNAUTHORIZED", "Email ou senha inválidos")
		return
	}
	email := strings.ToLower(strings.TrimSpace(request.Email))
	user, err := h.users.ByEmail(c.Request.Context(), email)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusUnauthorized, "UNAUTHORIZED", "Email ou senha inválidos")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	if !user.Active || user.Role != "ADMIN" {
		writeError(c, http.StatusUnauthorized, "UNAUTHORIZED", "Email ou senha inválidos")
		return
	}
	if bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(request.Password)) != nil {
		writeError(c, http.StatusUnauthorized, "UNAUTHORIZED", "Email ou senha inválidos")
		return
	}
	h.issueSession(c, user.Email, user.Name, user.Role)
}

func (h *AuthHandler) issueSession(c *gin.Context, email, name, role string) {
	token, expires, err := h.manager.Issue(email, name, role)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	http.SetCookie(c.Writer, &http.Cookie{
		Name: "BT_SESSION", Value: token, Path: "/api",
		MaxAge: int(time.Until(expires).Seconds()), Secure: h.secure,
		HttpOnly: true, SameSite: http.SameSiteStrictMode,
	})
	c.JSON(http.StatusOK, model.AuthResponse{
		User:      model.AdminUser{Email: email, Name: name, Role: "ADMIN"},
		ExpiresAt: expires,
	})
}

func (h *AuthHandler) Me(c *gin.Context) {
	email, _ := c.Get("adminEmail")
	name, _ := c.Get("adminName")
	c.JSON(http.StatusOK, model.AdminUser{
		Email: email.(string), Name: name.(string), Role: "ADMIN",
	})
}

func (h *AuthHandler) Refresh(c *gin.Context) {
	email, _ := c.Get("adminEmail")
	user, err := h.users.ByEmail(c.Request.Context(), email.(string))
	if err != nil || !user.Active || user.Role != "ADMIN" {
		writeError(c, http.StatusUnauthorized, "UNAUTHORIZED", "Email ou senha inválidos")
		return
	}
	h.issueSession(c, user.Email, user.Name, user.Role)
}

func (h *AuthHandler) Logout(c *gin.Context) {
	http.SetCookie(c.Writer, &http.Cookie{
		Name: "BT_SESSION", Value: "", Path: "/api", MaxAge: -1,
		Secure: h.secure, HttpOnly: true, SameSite: http.SameSiteStrictMode,
	})
	c.Status(http.StatusNoContent)
}
