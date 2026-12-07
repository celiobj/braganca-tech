package handler

import (
	"errors"
	"net/http"
	"strconv"
	"time"

	"braganca-tech/backend-go/internal/model"
	dbgen "braganca-tech/backend-go/internal/repository/db"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

func pageParams(c *gin.Context) (int32, int32) {
	page, err := strconv.Atoi(c.DefaultQuery("page", "0"))
	if err != nil || page < 0 {
		page = 0
	}
	size, err := strconv.Atoi(c.DefaultQuery("size", "20"))
	if err != nil || size < 1 {
		size = 20
	}
	if size > 100 {
		size = 100
	}
	return int32(size), int32(page * size)
}

func page[T any](content []T, total int64, number, size int32) model.Page[T] {
	totalPages := int64(0)
	if total > 0 {
		totalPages = (total + int64(size) - 1) / int64(size)
	}
	return model.Page[T]{
		Content: content, TotalElements: total, TotalPages: totalPages,
		Number: number, Size: size,
	}
}

func (api *API) GetDashboard(c *gin.Context) {
	counts, err := api.dashboard.Counts(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusOK, model.Dashboard{
		Projects: counts.Projects, Technologies: counts.Technologies, Services: counts.Services,
		Messages: counts.Messages, UnreadMessages: counts.UnreadMessages,
	})
}

func (api *API) GetAdminProjects(c *gin.Context) {
	size, offset := pageParams(c)
	number := int32(0)
	if size > 0 {
		number = offset / size
	}
	values, err := api.projects.Admin(c.Request.Context(), size, offset)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	total, err := api.projects.Count(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	content := make([]model.Project, 0, len(values))
	for _, value := range values {
		project, err := api.ProjectResponse(c, value)
		if err != nil {
			writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
			return
		}
		content = append(content, project)
	}
	c.JSON(http.StatusOK, page(content, total, number, size))
}

func (api *API) CreateAdminProject(c *gin.Context) {
	var request model.ProjectRequest
	if !bindJSON(c, &request) {
		return
	}
	for _, technologyID := range request.TechnologyIDs {
		if _, err := api.technologies.ByID(c.Request.Context(), technologyID); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(c, http.StatusNotFound, "NOT_FOUND", "Tecnologia "+strconv.FormatInt(technologyID, 10)+" não encontrada")
				return
			}
			writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
			return
		}
	}
	value, err := api.projects.Create(c.Request.Context(), dbgen.CreateProjectParams{
		Title: request.Title, Description: request.Description,
		DetailedDescription: model.Text(request.DetailedDescription),
		ImageUrl:            model.Text(request.ImageURL), GithubUrl: model.Text(request.GithubURL),
		DemoUrl: model.Text(request.DemoURL), Category: model.Text(request.Category),
		Featured: request.Featured, DisplayOrder: *request.DisplayOrder, Active: request.Active,
	}, request.TechnologyIDs)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	response, err := api.ProjectResponse(c, value)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusCreated, response)
}

func (api *API) UpdateAdminProject(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	var request model.ProjectRequest
	if !bindJSON(c, &request) {
		return
	}
	if _, err := api.projects.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Projeto não encontrado")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	for _, technologyID := range request.TechnologyIDs {
		if _, err := api.technologies.ByID(c.Request.Context(), technologyID); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				writeError(c, http.StatusNotFound, "NOT_FOUND", "Tecnologia "+strconv.FormatInt(technologyID, 10)+" não encontrada")
				return
			}
			writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
			return
		}
	}
	value, err := api.projects.Update(c.Request.Context(), dbgen.UpdateProjectParams{
		ID: id, Title: request.Title, Description: request.Description,
		DetailedDescription: model.Text(request.DetailedDescription),
		ImageUrl:            model.Text(request.ImageURL), GithubUrl: model.Text(request.GithubURL),
		DemoUrl: model.Text(request.DemoURL), Category: model.Text(request.Category),
		Featured: request.Featured, DisplayOrder: *request.DisplayOrder, Active: request.Active,
	}, request.TechnologyIDs)
	if err != nil {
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

func (api *API) DeleteAdminProject(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	if _, err := api.projects.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Projeto não encontrado")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	if err := api.projects.Delete(c.Request.Context(), id); err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.Status(http.StatusNoContent)
}

func (api *API) GetAdminTechnologies(c *gin.Context) {
	size, offset := pageParams(c)
	number := offset / size
	values, err := api.technologies.Admin(c.Request.Context(), size, offset)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	total, err := api.technologies.Count(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	content := make([]model.Technology, 0, len(values))
	for _, value := range values {
		content = append(content, technologyResponse(value))
	}
	c.JSON(http.StatusOK, page(content, total, number, size))
}

func (api *API) CreateAdminTechnology(c *gin.Context) {
	var request model.TechnologyRequest
	if !bindJSON(c, &request) {
		return
	}
	value, err := api.technologies.Create(c.Request.Context(), dbgen.CreateTechnologyParams{
		Name: request.Name, Category: request.Category, Icon: model.Text(request.Icon),
		DisplayOrder: *request.DisplayOrder, Active: request.Active,
	})
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusCreated, technologyResponse(value))
}

func (api *API) UpdateAdminTechnology(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	var request model.TechnologyRequest
	if !bindJSON(c, &request) {
		return
	}
	if _, err := api.technologies.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Tecnologia não encontrada")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	value, err := api.technologies.Update(c.Request.Context(), dbgen.UpdateTechnologyParams{
		ID: id, Name: request.Name, Category: request.Category, Icon: model.Text(request.Icon),
		DisplayOrder: *request.DisplayOrder, Active: request.Active,
	})
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusOK, technologyResponse(value))
}

func (api *API) DeleteAdminTechnology(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	if _, err := api.technologies.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Tecnologia não encontrada")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	if err := api.technologies.Delete(c.Request.Context(), id); err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.Status(http.StatusNoContent)
}

func (api *API) GetAdminServices(c *gin.Context) {
	size, offset := pageParams(c)
	number := offset / size
	values, err := api.services.Admin(c.Request.Context(), size, offset)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	total, err := api.services.Count(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	content := make([]model.Service, 0, len(values))
	for _, value := range values {
		content = append(content, serviceResponse(value))
	}
	c.JSON(http.StatusOK, page(content, total, number, size))
}

func (api *API) CreateAdminService(c *gin.Context) {
	var request model.ServiceRequest
	if !bindJSON(c, &request) {
		return
	}
	value, err := api.services.Create(c.Request.Context(), dbgen.CreateServiceParams{
		Name: request.Name, Description: request.Description, Icon: model.Text(request.Icon),
		DisplayOrder: *request.DisplayOrder, Active: request.Active,
	})
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusCreated, serviceResponse(value))
}

func (api *API) UpdateAdminService(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	var request model.ServiceRequest
	if !bindJSON(c, &request) {
		return
	}
	if _, err := api.services.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Serviço não encontrado")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	value, err := api.services.Update(c.Request.Context(), dbgen.UpdateServiceParams{
		ID: id, Name: request.Name, Description: request.Description, Icon: model.Text(request.Icon),
		DisplayOrder: *request.DisplayOrder, Active: request.Active,
	})
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusOK, serviceResponse(value))
}

func (api *API) DeleteAdminService(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	if _, err := api.services.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Serviço não encontrado")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	if err := api.services.Delete(c.Request.Context(), id); err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.Status(http.StatusNoContent)
}

func validDate(value *string) bool {
	if value == nil || *value == "" {
		return true
	}
	_, err := time.Parse("2006-01-02", *value)
	return err == nil
}

func (api *API) GetAdminExperiences(c *gin.Context) {
	values, err := api.experiences.List(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	content := make([]model.Experience, 0, len(values))
	for _, value := range values {
		content = append(content, experienceResponse(value))
	}
	c.JSON(http.StatusOK, content)
}

func (api *API) CreateAdminExperience(c *gin.Context) {
	var request model.ExperienceRequest
	if !bindJSON(c, &request) {
		return
	}
	if !validDate(request.StartDate) || !validDate(request.EndDate) {
		writeError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Datas inválidas")
		return
	}
	value, err := api.experiences.Create(c.Request.Context(), dbgen.CreateExperienceParams{
		Company: request.Company, Position: request.Position, Description: model.Text(request.Description),
		StartDate: model.ParseDate(request.StartDate), EndDate: model.ParseDate(request.EndDate),
		Current: request.Current, DisplayOrder: *request.DisplayOrder,
	})
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusCreated, experienceResponse(value))
}

func (api *API) UpdateAdminExperience(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	var request model.ExperienceRequest
	if !bindJSON(c, &request) {
		return
	}
	if !validDate(request.StartDate) || !validDate(request.EndDate) {
		writeError(c, http.StatusBadRequest, "VALIDATION_ERROR", "Datas inválidas")
		return
	}
	if _, err := api.experiences.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Experiência não encontrada")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	value, err := api.experiences.Update(c.Request.Context(), dbgen.UpdateExperienceParams{
		ID: id, Company: request.Company, Position: request.Position,
		Description: model.Text(request.Description),
		StartDate:   model.ParseDate(request.StartDate), EndDate: model.ParseDate(request.EndDate),
		Current: request.Current, DisplayOrder: *request.DisplayOrder,
	})
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusOK, experienceResponse(value))
}

func (api *API) DeleteAdminExperience(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	if _, err := api.experiences.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Experiência não encontrada")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	if err := api.experiences.Delete(c.Request.Context(), id); err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.Status(http.StatusNoContent)
}

func (api *API) UpdateAdminProfile(c *gin.Context) {
	var request model.ProfileRequest
	if !bindJSON(c, &request) {
		return
	}
	value, err := api.profiles.Upsert(c.Request.Context(), dbgen.UpsertProfileParams{
		CompanyName: request.CompanyName, Slogan: request.Slogan,
		Description: model.Text(request.Description), About: model.Text(request.About),
		Email: model.Text(request.Email), Phone: model.Text(request.Phone),
		LinkedinUrl: model.Text(request.LinkedinURL), GithubUrl: model.Text(request.GithubURL),
		LogoUrl: model.Text(request.LogoURL),
	})
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusOK, profileResponse(value))
}

func (api *API) GetAdminContacts(c *gin.Context) {
	size, offset := pageParams(c)
	number := offset / size
	values, err := api.contacts.Admin(c.Request.Context(), size, offset)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	total, err := api.contacts.Count(c.Request.Context())
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	content := make([]model.Contact, 0, len(values))
	for _, value := range values {
		content = append(content, contactResponse(value))
	}
	c.JSON(http.StatusOK, page(content, total, number, size))
}

func (api *API) MarkAdminContactRead(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	if _, err := api.contacts.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Mensagem não encontrada")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	value, err := api.contacts.MarkRead(c.Request.Context(), id)
	if err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.JSON(http.StatusOK, contactResponse(value))
}

func (api *API) DeleteAdminContact(c *gin.Context) {
	id, ok := parseID(c)
	if !ok {
		return
	}
	if _, err := api.contacts.ByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(c, http.StatusNotFound, "NOT_FOUND", "Mensagem não encontrada")
			return
		}
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	if err := api.contacts.Delete(c.Request.Context(), id); err != nil {
		writeError(c, http.StatusInternalServerError, "INTERNAL_SERVER_ERROR", "Erro interno do servidor")
		return
	}
	c.Status(http.StatusNoContent)
}
