-- name: GetProfile :one
SELECT * FROM profile WHERE id = $1;

-- name: UpsertProfile :one
INSERT INTO profile (
    id, company_name, slogan, description, about, email, phone,
    linkedin_url, github_url, logo_url, updated_at
) VALUES (
    1, $1, $2, $3, $4, $5, $6, $7, $8, $9, NOW()
)
ON CONFLICT (id) DO UPDATE SET
    company_name = EXCLUDED.company_name,
    slogan = EXCLUDED.slogan,
    description = EXCLUDED.description,
    about = EXCLUDED.about,
    email = EXCLUDED.email,
    phone = EXCLUDED.phone,
    linkedin_url = EXCLUDED.linkedin_url,
    github_url = EXCLUDED.github_url,
    logo_url = EXCLUDED.logo_url,
    updated_at = NOW()
RETURNING *;
