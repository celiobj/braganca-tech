package handler

import (
	"errors"
	"net/http"

	"braganca-tech/backend-go/internal/model"
	dbgen "braganca-tech/backend-go/internal/repository/db"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

func (api *API) GetProfile(c *gin.Context) {
	value, err := api.profiles.Get(c.Request.Context(), 1)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Perfil institucional não encontrado")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusOK, profileResponse(value))
}

func (api *API) GetProjects(c *gin.Context) {
	values, err := api.projects.Public(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	response := make([]model.Project, 0, len(values))
	for _, value := range values {
		project, err := api.ProjectResponse(c, value)
		if err != nil {
			writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
			return
		}
		response = append(response, project)
	}
	c.JSON(http.StatusOK, response)
}

func (api *API) GetFeaturedProjects(c *gin.Context) {
	values, err := api.projects.Featured(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	response := make([]model.Project, 0, len(values))
	for _, value := range values {
		project, err := api.ProjectResponse(c, value)
		if err != nil {
			writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
			return
		}
		response = append(response, project)
	}
	c.JSON(http.StatusOK, response)
}

func (api *API) GetProject(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	value, err := api.projects.PublicByID(c.Request.Context(), id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Projeto não encontrado")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	response, err := api.ProjectResponse(c, value)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusOK, response)
}

func (api *API) GetTechnologies(c *gin.Context) {
	values, err := api.technologies.Public(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	response := make([]model.Technology, 0, len(values))
	for _, value := range values {
		response = append(response, technologyResponse(value))
	}
	c.JSON(http.StatusOK, response)
}

func (api *API) GetServices(c *gin.Context) {
	values, err := api.services.Public(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	response := make([]model.Service, 0, len(values))
	for _, value := range values {
		response = append(response, serviceResponse(value))
	}
	c.JSON(http.StatusOK, response)
}

func (api *API) GetExperiences(c *gin.Context) {
	values, err := api.experiences.List(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	response := make([]model.Experience, 0, len(values))
	for _, value := range values {
		response = append(response, experienceResponse(value))
	}
	c.JSON(http.StatusOK, response)
}

func (api *API) CreateContact(c *gin.Context) {
	var request model.ContactRequest
	if !bindJSON(c, &request) {
		return
	}
	value, err := api.contacts.Create(c.Request.Context(), dbgen.CreateContactParams{
		Name: request.Name, Email: request.Email, Subject: request.Subject, Message: request.Message,
	})
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	_ = value
	c.JSON(http.StatusCreated, model.MessageResponse{Message: "Mensagem enviada com sucesso"})
}
