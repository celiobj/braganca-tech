-- name: ListExperiences :many
SELECT * FROM experiences
ORDER BY display_order ASC, id ASC;

-- name: GetExperience :one
SELECT * FROM experiences WHERE id = $1;

-- name: CreateExperience :one
INSERT INTO experiences (
    company, position, description, start_date, end_date, current, display_order
) VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING *;

-- name: UpdateExperience :one
UPDATE experiences
SET company = $2, position = $3, description = $4, start_date = $5,
    end_date = $6, current = $7, display_order = $8
WHERE id = $1
RETURNING *;

-- name: DeleteExperience :exec
DELETE FROM experiences WHERE id = $1;
