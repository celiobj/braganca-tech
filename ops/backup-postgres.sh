#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${ENV_FILE:-$ROOT_DIR/.env.production}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/braganca-tech}"
BACKUP_RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"

if [[ ! "$BACKUP_RETENTION_DAYS" =~ ^[1-9][0-9]*$ ]]; then
  printf 'BACKUP_RETENTION_DAYS must be a positive integer\n' >&2
  exit 1
fi

command -v docker >/dev/null 2>&1 || {
  printf 'Docker is required to create a database backup\n' >&2
  exit 1
}

if [[ "$ENV_FILE" != /* ]]; then
  ENV_FILE="$ROOT_DIR/$ENV_FILE"
fi

if [[ "$BACKUP_DIR" != /* ]]; then
  BACKUP_DIR="$ROOT_DIR/$BACKUP_DIR"
fi

if [[ ! -f "$ENV_FILE" ]]; then
  printf 'Environment file not found: %s\n' "$ENV_FILE" >&2
  exit 1
fi

umask 077
mkdir -p -- "$BACKUP_DIR"
chmod 700 -- "$BACKUP_DIR"

timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
backup_file="$BACKUP_DIR/braganca-tech_${timestamp}.dump"
temporary_file="$(mktemp "$BACKUP_DIR/.braganca-tech_${timestamp}.XXXXXX.tmp")"
trap 'rm -f -- "$temporary_file"' EXIT

docker compose \
  --env-file "$ENV_FILE" \
  -f "$ROOT_DIR/docker-compose.yml" \
  -f "$ROOT_DIR/docker-compose.prod.yml" \
  exec -T database sh -ec \
  'pg_dump --format=custom --no-owner --no-acl --username="$POSTGRES_USER" --dbname="$POSTGRES_DB"' \
  > "$temporary_file"

if [[ ! -s "$temporary_file" ]]; then
  printf 'Database backup is empty; refusing to publish it\n' >&2
  exit 1
fi

mv -- "$temporary_file" "$backup_file"
trap - EXIT

find "$BACKUP_DIR" -type f -name 'braganca-tech_*.dump' \
  -mtime "+$BACKUP_RETENTION_DAYS" -delete

printf 'Database backup created: %s\n' "$backup_file"
