-- name: ListPublicTechnologies :many
SELECT * FROM technologies
WHERE active = TRUE
ORDER BY display_order ASC, name ASC;

-- name: ListAdminTechnologies :many
SELECT * FROM technologies
ORDER BY id ASC
LIMIT $1 OFFSET $2;

-- name: CountTechnologies :one
SELECT COUNT(*) FROM technologies;

-- name: GetTechnology :one
SELECT * FROM technologies WHERE id = $1;

-- name: CreateTechnology :one
INSERT INTO technologies (name, category, icon, display_order, active)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: UpdateTechnology :one
UPDATE technologies
SET name = $2, category = $3, icon = $4, display_order = $5, active = $6
WHERE id = $1
RETURNING *;

-- name: DeleteTechnology :exec
DELETE FROM technologies WHERE id = $1;
