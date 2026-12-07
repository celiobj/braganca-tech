-- name: GetUserByEmail :one
SELECT * FROM users
WHERE LOWER(email) = LOWER($1)
LIMIT 1;

-- name: ActiveAdminExists :one
SELECT EXISTS(
    SELECT 1 FROM users
    WHERE role = 'ADMIN' AND active = TRUE
) AS exists;

-- name: EmailExistsIgnoreCase :one
SELECT EXISTS(
    SELECT 1 FROM users
    WHERE LOWER(email) = LOWER($1)
) AS exists;

-- name: CreateUser :one
INSERT INTO users (name, email, password, role, active)
VALUES ($1, $2, $3, $4, TRUE)
RETURNING *;
