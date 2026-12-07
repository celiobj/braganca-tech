package repository

import (
	"context"

	dbgen "braganca-tech/backend-go/internal/repository/db"

	"github.com/jackc/pgx/v5/pgxpool"
)

type ProjectRepository struct {
	pool    *pgxpool.Pool
	queries *dbgen.Queries
}

func NewProjectRepository(pool *pgxpool.Pool) *ProjectRepository {
	return &ProjectRepository{pool: pool, queries: dbgen.New(pool)}
}

func (r *ProjectRepository) Public(ctx context.Context) ([]dbgen.Project, error) {
	return r.queries.ListPublicProjects(ctx)
}

func (r *ProjectRepository) Featured(ctx context.Context) ([]dbgen.Project, error) {
	return r.queries.ListFeaturedProjects(ctx)
}

func (r *ProjectRepository) PublicByID(ctx context.Context, id int64) (dbgen.Project, error) {
	return r.queries.GetPublicProject(ctx, id)
}
func (r *ProjectRepository) ByID(ctx context.Context, id int64) (dbgen.Project, error) {
	return r.queries.GetProject(ctx, id)
}

func (r *ProjectRepository) Admin(ctx context.Context, limit, offset int32) ([]dbgen.Project, error) {
	return r.queries.ListAdminProjects(ctx, dbgen.ListAdminProjectsParams{Limit: limit, Offset: offset})
}

func (r *ProjectRepository) Technologies(ctx context.Context, projectID int64) ([]dbgen.Technology, error) {
	return r.queries.ListProjectTechnologies(ctx, projectID)
}

func (r *ProjectRepository) Create(ctx context.Context, arg dbgen.CreateProjectParams, technologyIDs []int64) (dbgen.Project, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return dbgen.Project{}, err
	}
	defer tx.Rollback(ctx)

	queries := r.queries.WithTx(tx)
	project, err := queries.CreateProject(ctx, arg)
	if err != nil {
		return dbgen.Project{}, err
	}
	for _, technologyID := range technologyIDs {
		if err := queries.AddProjectTechnology(ctx, dbgen.AddProjectTechnologyParams{
			ProjectID: project.ID, TechnologyID: technologyID,
		}); err != nil {
			return dbgen.Project{}, err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return dbgen.Project{}, err
	}
	return project, nil
}

func (r *ProjectRepository) Update(ctx context.Context, arg dbgen.UpdateProjectParams, technologyIDs []int64) (dbgen.Project, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return dbgen.Project{}, err
	}
	defer tx.Rollback(ctx)

	queries := r.queries.WithTx(tx)
	project, err := queries.UpdateProject(ctx, arg)
	if err != nil {
		return dbgen.Project{}, err
	}
	if err := queries.DeleteProjectTechnologies(ctx, arg.ID); err != nil {
		return dbgen.Project{}, err
	}
	for _, technologyID := range technologyIDs {
		if err := queries.AddProjectTechnology(ctx, dbgen.AddProjectTechnologyParams{
			ProjectID: arg.ID, TechnologyID: technologyID,
		}); err != nil {
			return dbgen.Project{}, err
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return dbgen.Project{}, err
	}
	return project, nil
}

func (r *ProjectRepository) Delete(ctx context.Context, id int64) error {
	return r.queries.DeleteProject(ctx, id)
}

func (r *ProjectRepository) Count(ctx context.Context) (int64, error) {
	return r.queries.CountProjects(ctx)
}

type TechnologyRepository struct {
	queries *dbgen.Queries
}

func NewTechnologyRepository(pool *pgxpool.Pool) *TechnologyRepository {
	return &TechnologyRepository{queries: dbgen.New(pool)}
}

func (r *TechnologyRepository) Public(ctx context.Context) ([]dbgen.Technology, error) {
	return r.queries.ListPublicTechnologies(ctx)
}
func (r *TechnologyRepository) ByID(ctx context.Context, id int64) (dbgen.Technology, error) {
	return r.queries.GetTechnology(ctx, id)
}
func (r *TechnologyRepository) Admin(ctx context.Context, limit, offset int32) ([]dbgen.Technology, error) {
	return r.queries.ListAdminTechnologies(ctx, dbgen.ListAdminTechnologiesParams{Limit: limit, Offset: offset})
}
func (r *TechnologyRepository) Create(ctx context.Context, arg dbgen.CreateTechnologyParams) (dbgen.Technology, error) {
	return r.queries.CreateTechnology(ctx, arg)
}
func (r *TechnologyRepository) Update(ctx context.Context, arg dbgen.UpdateTechnologyParams) (dbgen.Technology, error) {
	return r.queries.UpdateTechnology(ctx, arg)
}
func (r *TechnologyRepository) Delete(ctx context.Context, id int64) error {
	return r.queries.DeleteTechnology(ctx, id)
}
func (r *TechnologyRepository) Count(ctx context.Context) (int64, error) {
	return r.queries.CountTechnologies(ctx)
}

type ServiceRepository struct {
	queries *dbgen.Queries
}

func NewServiceRepository(pool *pgxpool.Pool) *ServiceRepository {
	return &ServiceRepository{queries: dbgen.New(pool)}
}

func (r *ServiceRepository) Public(ctx context.Context) ([]dbgen.Service, error) {
	return r.queries.ListPublicServices(ctx)
}
func (r *ServiceRepository) ByID(ctx context.Context, id int64) (dbgen.Service, error) {
	return r.queries.GetService(ctx, id)
}
func (r *ServiceRepository) Admin(ctx context.Context, limit, offset int32) ([]dbgen.Service, error) {
	return r.queries.ListAdminServices(ctx, dbgen.ListAdminServicesParams{Limit: limit, Offset: offset})
}
func (r *ServiceRepository) Create(ctx context.Context, arg dbgen.CreateServiceParams) (dbgen.Service, error) {
	return r.queries.CreateService(ctx, arg)
}
func (r *ServiceRepository) Update(ctx context.Context, arg dbgen.UpdateServiceParams) (dbgen.Service, error) {
	return r.queries.UpdateService(ctx, arg)
}
func (r *ServiceRepository) Delete(ctx context.Context, id int64) error {
	return r.queries.DeleteService(ctx, id)
}
func (r *ServiceRepository) Count(ctx context.Context) (int64, error) {
	return r.queries.CountServices(ctx)
}

type ExperienceRepository struct {
	queries *dbgen.Queries
}

func NewExperienceRepository(pool *pgxpool.Pool) *ExperienceRepository {
	return &ExperienceRepository{queries: dbgen.New(pool)}
}

func (r *ExperienceRepository) List(ctx context.Context) ([]dbgen.Experience, error) {
	return r.queries.ListExperiences(ctx)
}
func (r *ExperienceRepository) ByID(ctx context.Context, id int64) (dbgen.Experience, error) {
	return r.queries.GetExperience(ctx, id)
}
func (r *ExperienceRepository) Create(ctx context.Context, arg dbgen.CreateExperienceParams) (dbgen.Experience, error) {
	return r.queries.CreateExperience(ctx, arg)
}
func (r *ExperienceRepository) Update(ctx context.Context, arg dbgen.UpdateExperienceParams) (dbgen.Experience, error) {
	return r.queries.UpdateExperience(ctx, arg)
}
func (r *ExperienceRepository) Delete(ctx context.Context, id int64) error {
	return r.queries.DeleteExperience(ctx, id)
}

type ContactRepository struct {
	queries *dbgen.Queries
}

func NewContactRepository(pool *pgxpool.Pool) *ContactRepository {
	return &ContactRepository{queries: dbgen.New(pool)}
}

func (r *ContactRepository) Create(ctx context.Context, arg dbgen.CreateContactParams) (dbgen.Contact, error) {
	return r.queries.CreateContact(ctx, arg)
}
func (r *ContactRepository) Admin(ctx context.Context, limit, offset int32) ([]dbgen.Contact, error) {
	return r.queries.ListContacts(ctx, dbgen.ListContactsParams{Limit: limit, Offset: offset})
}
func (r *ContactRepository) MarkRead(ctx context.Context, id int64) (dbgen.Contact, error) {
	return r.queries.MarkContactRead(ctx, id)
}
func (r *ContactRepository) ByID(ctx context.Context, id int64) (dbgen.Contact, error) {
	return r.queries.GetContact(ctx, id)
}
func (r *ContactRepository) Delete(ctx context.Context, id int64) error {
	return r.queries.DeleteContact(ctx, id)
}
func (r *ContactRepository) Count(ctx context.Context) (int64, error) {
	return r.queries.CountContacts(ctx)
}
func (r *ContactRepository) CountUnread(ctx context.Context) (int64, error) {
	return r.queries.CountUnreadContacts(ctx)
}

type ProfileRepository struct {
	queries *dbgen.Queries
}

func NewProfileRepository(pool *pgxpool.Pool) *ProfileRepository {
	return &ProfileRepository{queries: dbgen.New(pool)}
}

func (r *ProfileRepository) Get(ctx context.Context, id int64) (dbgen.Profile, error) {
	return r.queries.GetProfile(ctx, id)
}
func (r *ProfileRepository) Upsert(ctx context.Context, arg dbgen.UpsertProfileParams) (dbgen.Profile, error) {
	return r.queries.UpsertProfile(ctx, arg)
}

type UserRepository struct {
	queries *dbgen.Queries
}

func NewUserRepository(pool *pgxpool.Pool) *UserRepository {
	return &UserRepository{queries: dbgen.New(pool)}
}

func (r *UserRepository) ByEmail(ctx context.Context, email string) (dbgen.User, error) {
	return r.queries.GetUserByEmail(ctx, email)
}
func (r *UserRepository) ActiveAdminExists(ctx context.Context) (bool, error) {
	return r.queries.ActiveAdminExists(ctx)
}
func (r *UserRepository) EmailExistsIgnoreCase(ctx context.Context, email string) (bool, error) {
	return r.queries.EmailExistsIgnoreCase(ctx, email)
}
func (r *UserRepository) Create(ctx context.Context, arg dbgen.CreateUserParams) (dbgen.User, error) {
	return r.queries.CreateUser(ctx, arg)
}

type DashboardRepository struct {
	projects     *ProjectRepository
	technologies *TechnologyRepository
	services     *ServiceRepository
	contacts     *ContactRepository
}

func NewDashboardRepository(pool *pgxpool.Pool) *DashboardRepository {
	return &DashboardRepository{
		projects:     NewProjectRepository(pool),
		technologies: NewTechnologyRepository(pool),
		services:     NewServiceRepository(pool),
		contacts:     NewContactRepository(pool),
	}
}

type DashboardCounts struct {
	Projects       int64
	Technologies   int64
	Services       int64
	Messages       int64
	UnreadMessages int64
}

func (r *DashboardRepository) Counts(ctx context.Context) (DashboardCounts, error) {
	var counts DashboardCounts
	var err error
	counts.Projects, err = r.projects.Count(ctx)
	if err != nil {
		return counts, err
	}
	counts.Technologies, err = r.technologies.Count(ctx)
	if err != nil {
		return counts, err
	}
	counts.Services, err = r.services.Count(ctx)
	if err != nil {
		return counts, err
	}
	counts.Messages, err = r.contacts.Count(ctx)
	if err != nil {
		return counts, err
	}
	counts.UnreadMessages, err = r.contacts.CountUnread(ctx)
	return counts, err
}
