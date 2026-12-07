-- name: ListPublicProjects :many
SELECT * FROM projects
WHERE active = TRUE
ORDER BY display_order ASC, created_at DESC;

-- name: ListFeaturedProjects :many
SELECT * FROM projects
WHERE active = TRUE AND featured = TRUE
ORDER BY display_order ASC, created_at DESC;

-- name: GetPublicProject :one
SELECT * FROM projects
WHERE id = $1 AND active = TRUE;

-- name: GetProject :one
SELECT * FROM projects WHERE id = $1;

-- name: ListAdminProjects :many
SELECT * FROM projects
ORDER BY id ASC
LIMIT $1 OFFSET $2;

-- name: CountProjects :one
SELECT COUNT(*) FROM projects;

-- name: CreateProject :one
INSERT INTO projects (
    title, description, detailed_description, image_url, github_url, demo_url,
    category, featured, display_order, active
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
RETURNING *;

-- name: UpdateProject :one
UPDATE projects
SET title = $2, description = $3, detailed_description = $4, image_url = $5,
    github_url = $6, demo_url = $7, category = $8, featured = $9,
    display_order = $10, active = $11, updated_at = NOW()
WHERE id = $1
RETURNING *;

-- name: DeleteProject :exec
DELETE FROM projects WHERE id = $1;

-- name: ListProjectTechnologies :many
SELECT t.* FROM technologies t
JOIN project_technologies pt ON pt.technology_id = t.id
WHERE pt.project_id = $1
ORDER BY t.name ASC;

-- name: DeleteProjectTechnologies :exec
DELETE FROM project_technologies WHERE project_id = $1;

-- name: AddProjectTechnology :exec
INSERT INTO project_technologies (project_id, technology_id)
VALUES ($1, $2)
ON CONFLICT DO NOTHING;
