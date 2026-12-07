package handler

import (
	"net/http"

	"braganca-tech/backend-go/docs"

	"github.com/gin-gonic/gin"
)

func RegisterDocs(engine *gin.Engine) {
	engine.GET("/api-docs", func(c *gin.Context) {
		content, err := docs.OpenAPI()
		if err != nil {
			writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
			return
		}
		c.Data(http.StatusOK, "application/yaml; charset=utf-8", content)
	})
	engine.GET("/swagger-ui.html", func(c *gin.Context) {
		content, err := docs.SwaggerUI()
		if err != nil {
			writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
			return
		}
		c.Data(http.StatusOK, "text/html; charset=utf-8", content)
	})
	engine.GET("/swagger-ui/*path", func(c *gin.Context) {
		c.Status(http.StatusNotFound)
	})
}
