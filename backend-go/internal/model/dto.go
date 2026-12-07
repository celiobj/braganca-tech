package model

import "time"

type Profile struct {
	ID          int64   `json:"id"`
	CompanyName string  `json:"companyName"`
	Slogan      string  `json:"slogan"`
	Description *string `json:"description"`
	About       *string `json:"about"`
	Email       *string `json:"email"`
	Phone       *string `json:"phone"`
	LinkedinURL *string `json:"linkedinUrl"`
	GithubURL   *string `json:"githubUrl"`
	LogoURL     *string `json:"logoUrl"`
}

type ProfileRequest struct {
	CompanyName string  `json:"companyName" binding:"required,max=120"`
	Slogan      string  `json:"slogan" binding:"required,max=180"`
	Description *string `json:"description" binding:"omitempty,max=4000"`
	About       *string `json:"about" binding:"omitempty,max=4000"`
	Email       *string `json:"email" binding:"omitempty,email,max=180"`
	Phone       *string `json:"phone" binding:"omitempty,max=30"`
	LinkedinURL *string `json:"linkedinUrl" binding:"omitempty,max=255"`
	GithubURL   *string `json:"githubUrl" binding:"omitempty,max=255"`
	LogoURL     *string `json:"logoUrl" binding:"omitempty,max=255"`
}

type Technology struct {
	ID           int64   `json:"id"`
	Name         string  `json:"name"`
	Category     string  `json:"category"`
	Icon         *string `json:"icon"`
	DisplayOrder int32   `json:"displayOrder"`
	Active       bool    `json:"active"`
}

type TechnologyRequest struct {
	Name         string  `json:"name" binding:"required,max=100"`
	Category     string  `json:"category" binding:"required,max=50"`
	Icon         *string `json:"icon" binding:"omitempty,max=100"`
	DisplayOrder *int32  `json:"displayOrder" binding:"required"`
	Active       bool    `json:"active"`
}

type Service struct {
	ID           int64   `json:"id"`
	Name         string  `json:"name"`
	Description  string  `json:"description"`
	Icon         *string `json:"icon"`
	DisplayOrder int32   `json:"displayOrder"`
	Active       bool    `json:"active"`
}

type ServiceRequest struct {
	Name         string  `json:"name" binding:"required,max=120"`
	Description  string  `json:"description" binding:"required,max=500"`
	Icon         *string `json:"icon" binding:"omitempty,max=100"`
	DisplayOrder *int32  `json:"displayOrder" binding:"required"`
	Active       bool    `json:"active"`
}

type Experience struct {
	ID           int64   `json:"id"`
	Company      string  `json:"company"`
	Position     string  `json:"position"`
	Description  *string `json:"description"`
	StartDate    *string `json:"startDate"`
	EndDate      *string `json:"endDate"`
	Current      bool    `json:"current"`
	DisplayOrder int32   `json:"displayOrder"`
}

type ExperienceRequest struct {
	Company      string  `json:"company" binding:"required,max=120"`
	Position     string  `json:"position" binding:"required,max=120"`
	Description  *string `json:"description" binding:"omitempty,max=4000"`
	StartDate    *string `json:"startDate"`
	EndDate      *string `json:"endDate"`
	Current      bool    `json:"current"`
	DisplayOrder *int32  `json:"displayOrder" binding:"required"`
}

type Project struct {
	ID                  int64        `json:"id"`
	Title               string       `json:"title"`
	Description         string       `json:"description"`
	DetailedDescription *string      `json:"detailedDescription"`
	ImageURL            *string      `json:"imageUrl"`
	GithubURL           *string      `json:"githubUrl"`
	DemoURL             *string      `json:"demoUrl"`
	Category            *string      `json:"category"`
	Featured            bool         `json:"featured"`
	DisplayOrder        int32        `json:"displayOrder"`
	Active              bool         `json:"active"`
	Technologies        []Technology `json:"technologies"`
}

type ProjectRequest struct {
	Title               string  `json:"title" binding:"required,max=180"`
	Description         string  `json:"description" binding:"required,max=500"`
	DetailedDescription *string `json:"detailedDescription" binding:"omitempty,max=4000"`
	ImageURL            *string `json:"imageUrl" binding:"omitempty,max=255"`
	GithubURL           *string `json:"githubUrl" binding:"omitempty,max=255"`
	DemoURL             *string `json:"demoUrl" binding:"omitempty,max=255"`
	Category            *string `json:"category" binding:"omitempty,max=80"`
	Featured            bool    `json:"featured"`
	DisplayOrder        *int32  `json:"displayOrder" binding:"required"`
	Active              bool    `json:"active"`
	TechnologyIDs       []int64 `json:"technologyIds"`
}

type ContactRequest struct {
	Name    string `json:"name" binding:"required,max=100"`
	Email   string `json:"email" binding:"required,email,max=180"`
	Subject string `json:"subject" binding:"required,max=180"`
	Message string `json:"message" binding:"required,max=4000"`
}

type Contact struct {
	ID        int64     `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Subject   string    `json:"subject"`
	Message   string    `json:"message"`
	Read      bool      `json:"read"`
	CreatedAt time.Time `json:"createdAt"`
}

type Dashboard struct {
	Projects       int64 `json:"projects"`
	Technologies   int64 `json:"technologies"`
	Services       int64 `json:"services"`
	Messages       int64 `json:"messages"`
	UnreadMessages int64 `json:"unreadMessages"`
}

type Page[T any] struct {
	Content       []T   `json:"content"`
	TotalElements int64 `json:"totalElements"`
	TotalPages    int64 `json:"totalPages"`
	Number        int32 `json:"number"`
	Size          int32 `json:"size"`
}

type MessageResponse struct {
	Message string `json:"message"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email,max=180"`
	Password string `json:"password" binding:"required,max=72"`
}

type AdminUser struct {
	Email string `json:"email"`
	Name  string `json:"name"`
	Role  string `json:"role"`
}

type AuthResponse struct {
	User      AdminUser `json:"user"`
	ExpiresAt time.Time `json:"expiresAt"`
}

type CSRFResponse struct {
	Token string `json:"token"`
}
