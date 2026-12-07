package security

import (
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

func securityError(c *gin.Context, status int, code, message string) {
	c.JSON(status, gin.H{"timestamp": time.Now().UTC(), "code": code, "message": message})
	c.Abort()
}

func AuthMiddleware(manager *JWTManager) gin.HandlerFunc {
	return func(c *gin.Context) {
		tokenString := ""
		if cookie, err := c.Cookie("BT_SESSION"); err == nil {
			tokenString = cookie
		}
		if tokenString == "" {
			authorization := c.GetHeader("Authorization")
			if strings.HasPrefix(strings.ToLower(authorization), "bearer ") {
				tokenString = strings.TrimSpace(authorization[7:])
			}
		}
		if tokenString == "" {
			securityError(c, http.StatusUnauthorized, "UNAUTHORIZED", "Autenticação necessária")
			return
		}
		claims, err := manager.Verify(tokenString)
		if err != nil {
			securityError(c, http.StatusUnauthorized, "UNAUTHORIZED", "Autenticação necessária")
			return
		}
		c.Set("adminEmail", claims.Subject)
		c.Set("adminName", claims.Name)
		c.Set("adminRole", "ADMIN")
		c.Next()
	}
}

func CSRFMiddleware(store *CSRFStore) gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.Request.Method == http.MethodPost || c.Request.Method == http.MethodPut ||
			c.Request.Method == http.MethodPatch || c.Request.Method == http.MethodDelete {
			if !store.Valid(c.GetHeader("X-XSRF-TOKEN")) {
				securityError(c, http.StatusForbidden, "CSRF_INVALID", "Token CSRF inválido")
				return
			}
		}
		c.Next()
	}
}

func TrustedClientIP(c *gin.Context, trustedNetworks []string) string {
	remoteIP, _, err := net.SplitHostPort(c.Request.RemoteAddr)
	if err != nil {
		remoteIP = c.Request.RemoteAddr
	}
	if len(trustedNetworks) == 0 {
		return remoteIP
	}
	forwarded := c.GetHeader("X-Forwarded-For")
	if forwarded == "" {
		return remoteIP
	}
	remote := net.ParseIP(remoteIP)
	if remote == nil {
		return remoteIP
	}
	trusted := false
	for _, cidr := range trustedNetworks {
		_, network, parseErr := net.ParseCIDR(cidr)
		if parseErr == nil && network.Contains(remote) {
			trusted = true
			break
		}
	}
	if !trusted {
		return remoteIP
	}
	first := strings.TrimSpace(strings.Split(forwarded, ",")[0])
	if net.ParseIP(first) != nil {
		return first
	}
	return remoteIP
}

func CORSMiddleware(allowedOrigins []string) gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		allowed := false
		for _, item := range allowedOrigins {
			if item == "*" || item == origin {
				allowed = true
				break
			}
		}
		if allowed {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Vary", "Origin")
			c.Header("Access-Control-Allow-Credentials", "true")
			c.Header("Access-Control-Allow-Headers", "Content-Type,Authorization,X-XSRF-TOKEN")
			c.Header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
		}
		if c.Request.Method == http.MethodOptions {
			c.Status(http.StatusNoContent)
			c.Abort()
			return
		}
		c.Next()
	}
}

func RateLimitMiddleware(limiter *RateLimiter, trustedNetworks []string) gin.HandlerFunc {
	return func(c *gin.Context) {
		path := c.Request.URL.Path
		if c.Request.Method != http.MethodPost ||
			(path != "/api/auth/login" && path != "/api/public/contacts") {
			c.Next()
			return
		}
		ip := TrustedClientIP(c, trustedNetworks)
		allowed, retry := limiter.Allow(ip, path)
		if !allowed {
			c.Header("Retry-After", strconv.FormatInt(int64(retry.Seconds()+0.999), 10))
			securityError(c, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas requisições. Tente novamente mais tarde.")
			return
		}
		c.Next()
	}
}
