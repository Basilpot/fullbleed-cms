#!/usr/bin/env bash
# Opens every page, signed out and signed in, and expects a 200. The other scripts
# only drive the API, so a page that fails to render gets past them. Run it against
# the built worker too: some render errors (a missing Suspense boundary) are
# production-only.
#
#   pnpm dev                      # then, in another shell:
#   scripts/pages-check.sh
#   scripts/pages-check.sh http://localhost:8787   # pnpm build && pnpm start
set -euo pipefail

BASE="${1:-http://localhost:3001}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ID="$(date +%s)-$$"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
PASSED=0; FAILED=0

open_page() { # url path, then curl args
  local path="$1" code; shift
  code=$(curl -s --max-time 60 -o /dev/null -w '%{http_code}' "$@" "$BASE$path")
  if [ "$code" = "200" ]; then PASSED=$((PASSED + 1))
  else FAILED=$((FAILED + 1)); echo "  FAIL $path (got $code)"; fi
}

BODY=$(jq -nc --arg e "pages-$ID@test.dev" --arg w "Pages $ID" '{name: "P", email: $e, password: "check-password-123", workspaceName: $w}')
SLUG=$(curl -s --max-time 60 -c "$TMP/c" -X POST "$BASE/api/auth/register" -H 'Content-Type: application/json' -d "$BODY" | jq -r '.data.workspace.slug // empty')
[ -n "$SLUG" ] || { echo "FAIL: register" >&2; exit 1; }

for path in / /login "/login?next=/dashboard" /signup /docs /docs/public-api; do open_page "$path"; done

# Every dashboard page on disk, so new ones are covered without editing this file.
WS="$ROOT/app/(dash)/workspace/[slug]"
while IFS= read -r file; do
  page="${file#"$WS/"}"
  open_page "/workspace/$SLUG/${page%/page.tsx}" -b "$TMP/c"
done < <(find "$WS" -mindepth 2 -name page.tsx | sort)

echo "$PASSED passed, $FAILED failed"
[ "$FAILED" -eq 0 ]
