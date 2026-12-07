-- name: ListPublicServices :many
SELECT * FROM services
WHERE active = TRUE
ORDER BY display_order ASC, name ASC;

-- name: ListAdminServices :many
SELECT * FROM services
ORDER BY id ASC
LIMIT $1 OFFSET $2;

-- name: CountServices :one
SELECT COUNT(*) FROM services;

-- name: GetService :one
SELECT * FROM services WHERE id = $1;

-- name: CreateService :one
INSERT INTO services (name, description, icon, display_order, active)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: UpdateService :one
UPDATE services
SET name = $2, description = $3, icon = $4, display_order = $5, active = $6
WHERE id = $1
RETURNING *;

-- name: DeleteService :exec
DELETE FROM services WHERE id = $1;
