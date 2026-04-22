#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/posts-api"

poetry run python scripts/migrate.py
poetry run python scripts/seed_users.py
poetry run python scripts/seed_content.py

trap 'kill 0' INT TERM
poetry run python app.py &
(cd ../posts-crud && npm run dev) &
wait
