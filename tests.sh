#!/usr/bin/env bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
API_DIR="$ROOT/posts-api"
FRONTEND_DIR="$ROOT/posts-crud"
API_URL="${API_URL:-http://localhost:5000}"

# ── Backend unit/integration/api tests ───────────────────────────

echo "Running backend tests..."
cd "$API_DIR"
poetry run python -m pytest tests/ -v

# ── Frontend tests ────────────────────────────────────────────────

echo ""
echo "Running frontend tests..."
cd "$FRONTEND_DIR"
npm test -- --run

# ── E2E smoke test (only if API is reachable) ─────────────────────

echo ""
if ! curl -s -o /dev/null -w "%{http_code}" "$API_URL/content" | grep -q "401"; then
  echo "API not available at $API_URL — skipping E2E smoke test."
  exit 0
fi

echo "Running E2E smoke test against $API_URL..."

creds() {
  awk -v u="$1" '
    /^username:/ { user = $2 }
    /^password:/ && user == u { print $2; exit }
  ' "$ROOT/users.txt"
}

login() {
  local user="$1" pass="$2"
  curl -s -X POST "$API_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"$user\",\"password\":\"$pass\"}" \
    | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['token'])"
}

get_content_types() {
  curl -s "$API_URL/content" -H "Authorization: Bearer $1" \
    | python3 -c "import sys,json; items=json.load(sys.stdin); types=sorted({i['type'] for i in items}); print(types)"
}

get_content_count() {
  curl -s "$API_URL/content" -H "Authorization: Bearer $1" \
    | python3 -c "import sys,json; print(len(json.load(sys.stdin)))"
}

ALICE_PASS="$(creds alice)"
MOD_PASS="$(creds moderator)"

if [ -z "$ALICE_PASS" ] || [ -z "$MOD_PASS" ]; then
  echo "Could not read credentials from users.txt — skipping E2E."
  exit 0
fi

ALICE_TOKEN=$(login alice "$ALICE_PASS")
MOD_TOKEN=$(login moderator "$MOD_PASS")

COUNT=$(get_content_count "$ALICE_TOKEN")
TYPES=$(get_content_types "$ALICE_TOKEN")

echo "  Content items: $COUNT"
echo "  Types present: $TYPES"

if [ "$COUNT" -lt 12 ]; then
  echo "FAIL: expected at least 12 content items, got $COUNT."
  exit 1
fi

if [ "$TYPES" != "['movie', 'series']" ]; then
  echo "FAIL: expected both 'movie' and 'series' types."
  exit 1
fi

# Test type filter
MOVIE_COUNT=$(curl -s "$API_URL/content?type=movie" -H "Authorization: Bearer $ALICE_TOKEN" \
  | python3 -c "import sys,json; print(len(json.load(sys.stdin)))")
SERIES_COUNT=$(curl -s "$API_URL/content?type=series" -H "Authorization: Bearer $ALICE_TOKEN" \
  | python3 -c "import sys,json; print(len(json.load(sys.stdin)))")

echo "  Movies: $MOVIE_COUNT  |  Series: $SERIES_COUNT"

if [ "$MOVIE_COUNT" -lt 1 ] || [ "$SERIES_COUNT" -lt 1 ]; then
  echo "FAIL: type filter not working."
  exit 1
fi

# Verify moderator role
MOD_ROLE=$(curl -s "$API_URL/auth/me" -H "Authorization: Bearer $MOD_TOKEN" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['role'])")

if [ "$MOD_ROLE" != "moderator" ]; then
  echo "FAIL: moderator role not returned by /auth/me."
  exit 1
fi

echo ""
echo "OK: all E2E checks passed."
