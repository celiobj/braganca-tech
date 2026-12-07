-- name: ListContacts :many
SELECT * FROM contacts
ORDER BY created_at DESC
LIMIT $1 OFFSET $2;

-- name: CountContacts :one
SELECT COUNT(*) FROM contacts;

-- name: CountUnreadContacts :one
SELECT COUNT(*) FROM contacts WHERE read = FALSE;

-- name: GetContact :one
SELECT * FROM contacts WHERE id = $1;

-- name: CreateContact :one
INSERT INTO contacts (name, email, subject, message, read)
VALUES ($1, $2, $3, $4, FALSE)
RETURNING *;

-- name: MarkContactRead :one
UPDATE contacts SET read = TRUE WHERE id = $1 RETURNING *;

-- name: DeleteContact :exec
DELETE FROM contacts WHERE id = $1;
