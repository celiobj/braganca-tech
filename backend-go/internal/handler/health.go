package handler

import (
	"context"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

type HealthHandler struct {
	Pool *pgxpool.Pool
}

func (h HealthHandler) Health(c *gin.Context) {
	status := "UP"
	httpStatus := http.StatusOK
	if h.Pool == nil {
		status = "DOWN"
		httpStatus = http.StatusServiceUnavailable
	} else if err := h.Pool.Ping(context.Background()); err != nil {
		status = "DOWN"
		httpStatus = http.StatusServiceUnavailable
	}
	c.JSON(httpStatus, gin.H{"status": status})
}
