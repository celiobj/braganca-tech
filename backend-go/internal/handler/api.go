package handler

import (
	"errors"
	"net/http"
	"strconv"
	"time"

	"braganca-tech/backend-go/internal/model"
	repository "braganca-tech/backend-go/internal/repository"
	dbgen "braganca-tech/backend-go/internal/repository/db"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"github.com/jackc/pgx/v5/pgtype"
)

type API struct {
	projects     *repository.ProjectRepository
	technologies *repository.TechnologyRepository
	services     *repository.ServiceRepository
	experiences  *repository.ExperienceRepository
	contacts     *repository.ContactRepository
	profiles     *repository.ProfileRepository
	dashboard    *repository.DashboardRepository
}

func NewAPIWithRepositories(
	projects *repository.ProjectRepository,
	technologies *repository.TechnologyRepository,
	services *repository.ServiceRepository,
	experiences *repository.ExperienceRepository,
	contacts *repository.ContactRepository,
	profiles *repository.ProfileRepository,
	dashboard *repository.DashboardRepository,
) *API {
	return &API{
		projects: projects, technologies: technologies, services: services,
		experiences: experiences, contacts: contacts, profiles: profiles, dashboard: dashboard,
	}
}

func writeError(c *gin.Context, status int, code, message string) {
	c.JSON(status, gin.H{"timestamp": time.Now().UTC(), "code": code, "message": message})
}

func bindJSON(c *gin.Context, value any) bool {
	if err := c.ShouldBindJSON(value); err != nil {
		fields := map[string]string{}
		var validationErrors validator.ValidationErrors
		if errors.As(err, &validationErrors) {
			for _, fieldError := range validationErrors {
				fields[fieldError.Field()] = validationMessage(fieldError)
			}
		}
		body := gin.H{
			"timestamp": time.Now().UTC(),
			"code":      "VALIDATION_ERROR",
			"message":   "Dados inválidos",
		}
		if len(fields) > 0 {
			body["fields"] = fields
		}
		c.JSON(http.StatusBadRequest, body)
		return false
	}
	return true
}

func validationMessage(err validator.FieldError) string {
	switch err.Tag() {
	case "required":
		return "não pode ser vazio"
	case "email":
		return "deve ser um endereço de e-mail válido"
	case "max":
		return "deve ter no máximo " + err.Param() + " caracteres"
	default:
		return "valor inválido"
	}
}

func textPtr(value pgtype.Text) *string {
	return model.TextPtr(value)
}

func profileResponse(value dbgen.Profile) model.Profile {
	return model.Profile{
		ID: value.ID, CompanyName: value.CompanyName, Slogan: value.Slogan,
		Description: textPtr(value.Description), About: textPtr(value.About),
		Email: textPtr(value.Email), Phone: textPtr(value.Phone),
		LinkedinURL: textPtr(value.LinkedinUrl), GithubURL: textPtr(value.GithubUrl),
		LogoURL: textPtr(value.LogoUrl),
	}
}

func technologyResponse(value dbgen.Technology) model.Technology {
	return model.Technology{
		ID: value.ID, Name: value.Name, Category: value.Category,
		Icon: textPtr(value.Icon), DisplayOrder: value.DisplayOrder, Active: value.Active,
	}
}

func serviceResponse(value dbgen.Service) model.Service {
	return model.Service{
		ID: value.ID, Name: value.Name, Description: value.Description,
		Icon: textPtr(value.Icon), DisplayOrder: value.DisplayOrder, Active: value.Active,
	}
}

func experienceResponse(value dbgen.Experience) model.Experience {
	return model.Experience{
		ID: value.ID, Company: value.Company, Position: value.Position,
		Description: textPtr(value.Description),
		StartDate:   model.DatePtr(value.StartDate), EndDate: model.DatePtr(value.EndDate),
		Current: value.Current, DisplayOrder: value.DisplayOrder,
	}
}

func contactResponse(value dbgen.Contact) model.Contact {
	createdAt := time.Time{}
	if value.CreatedAt.Valid {
		createdAt = value.CreatedAt.Time
	}
	return model.Contact{
		ID: value.ID, Name: value.Name, Email: value.Email, Subject: value.Subject,
		Message: value.Message, Read: value.Read, CreatedAt: createdAt,
	}
}

func (api *API) ProjectResponse(ctx *gin.Context, value dbgen.Project) (model.Project, error) {
	technologies, err := api.projects.Technologies(ctx.Request.Context(), value.ID)
	if err != nil {
		return model.Project{}, err
	}
	items := make([]model.Technology, 0, len(technologies))
	for _, technology := range technologies {
		items = append(items, technologyResponse(technology))
	}
	return model.Project{
		ID: value.ID, Title: value.Title, Description: value.Description,
		DetailedDescription: textPtr(value.DetailedDescription), ImageURL: textPtr(value.ImageUrl),
		GithubURL: textPtr(value.GithubUrl), DemoURL: textPtr(value.DemoUrl),
		Category: textPtr(value.Category), Featured: value.Featured,
		DisplayOrder: value.DisplayOrder, Active: value.Active, Technologies: items,
	}, nil
}

func parseID(c *gin.Context) (int64, bool) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		writeError(c, http.StatusNotFound, "NOT_FOUND", "Recurso não encontrado")
		return 0, false
	}
	return id, true
}
