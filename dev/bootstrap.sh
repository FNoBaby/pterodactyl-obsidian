#!/usr/bin/env bash
# Prepares the test panel of dev/docker-compose.yml: migrations, seeders (eggs and nests) and one
# synthetic admin, admin@obsidian.test. Safe to run again. Uses only the test stack's own containers.
set -euo pipefail
cd "$(dirname "$0")"
[[ -f .env ]] || { echo "dev/.env is missing: copy dev/.env.example and fill it in" >&2; exit 1; }
# shellcheck disable=SC1091
source .env
[[ -n "${ADMIN_PASSWORD:-}" ]] || { echo "set ADMIN_PASSWORD in dev/.env" >&2; exit 1; }

compose=(docker compose -f docker-compose.yml --env-file .env)
artisan() { "${compose[@]}" exec -T -u nginx -w /app panel php artisan "$@"; }

artisan migrate --seed --force
# p:user:make refuses an email that exists, which is what a second run hits. The password is a
# throwaway for this local stack only (it is visible to local process listings while the command runs).
artisan p:user:make --email=admin@obsidian.test --username=admin --name-first=Test --name-last=Admin \
    --password="$ADMIN_PASSWORD" --admin=1 --no-interaction \
    || echo "admin@obsidian.test already exists (or could not be created; see above)"

echo "Test panel ready: http://127.0.0.1:${PANEL_PORT:-8090} (admin@obsidian.test)"
