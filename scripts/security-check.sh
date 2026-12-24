#!/usr/bin/env bash
# Drives the tenant-isolation and input-validation paths over HTTP: one
# workspace cannot touch another's tags, categories or posts; uploads cannot run
# script on the dashboard origin; bad input gets a 4xx, never a 500.
# Reports every failure instead of stopping at the first.
#
#   pnpm dev                      # then, in another shell:
#   scripts/security-check.sh
#   scripts/security-check.sh http://localhost:8787   # or wrangler dev
set -euo pipefail

BASE="${1:-http://localhost:3001}"
ID="$(date +%s)-$$"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

A="$TMP/a.txt"; B="$TMP/b.txt"; E="$TMP/e.txt"
PASSED=0; FAILED=0
check() {
  if [ "$2" = "$3" ]; then PASSED=$((PASSED + 1)); echo "  ok   $1"
  else FAILED=$((FAILED + 1)); echo "  FAIL $1 (want '$3', got '$2')"; fi
}

# $1 cookie, $2 workspace slug the request comes from, then curl args
as() { local cookie="$1" ws="$2"; shift 2; curl -s --max-time 30 -b "$cookie" -e "$BASE/workspace/$ws/dashboard" "$@"; }
json() { as "$1" "$2" -X "$3" "$BASE$4" -H 'Content-Type: application/json' ${5:+-d "$5"}; }
status() { as "$1" "$2" -o /dev/null -w '%{http_code}' -X "$3" "$BASE$4" -H 'Content-Type: application/json' ${5:+-d "$5"}; }
register() {
  curl -s --max-time 60 -c "$1" -X POST "$BASE/api/auth/register" -H 'Content-Type: application/json' \
    -d "{\"name\":\"$2\",\"email\":\"$3\",\"password\":\"check-password-123\",\"workspaceName\":\"$4\"}" | jq -r '.data.workspace.slug // empty'
}

A_SLUG=$(register "$A" "A" "sec-a-$ID@test.dev" "SecA $ID")
B_SLUG=$(register "$B" "B" "sec-b-$ID@test.dev" "SecB $ID")
[ -n "$A_SLUG" ] && [ -n "$B_SLUG" ] || { echo "FAIL: register" >&2; exit 1; }

# 1. workspace B cannot detach tags from workspace A's posts
json "$A" "$A_SLUG" POST /api/blogs '{"title":"One","slug":"one","content":"x","published":true,"tags":"Keep"}' > /dev/null
TAG=$(as "$A" "$A_SLUG" "$BASE/api/tags" | jq -r '.data.tags[0].id')
POST=$(as "$A" "$A_SLUG" "$BASE/api/blogs/one" | jq -r '.id')
tags_of_one() { as "$A" "$A_SLUG" "$BASE/api/blogs/one" | jq -r '.tags'; }
check "foreign tag delete is refused" "$(status "$B" "$B_SLUG" DELETE "/api/tags/$TAG")" "404"
check "foreign tag delete leaves the post tagged" "$(tags_of_one)" "Keep"
json "$A" "$A_SLUG" PATCH /api/blogs/update/one '{"title":"One","slug":"one","content":"x","published":true,"tags":"Keep"}' > /dev/null
check "foreign post delete is refused" "$(status "$B" "$B_SLUG" DELETE "/api/blogs/$POST?permanent=true")" "404"
check "foreign post delete leaves the post tagged" "$(tags_of_one)" "Keep"

# 2. categories are only assignable inside their own workspace
json "$A" "$A_SLUG" POST /api/info-page/categories '{"categoryName":"Secret","categoryHandle":"secret"}' > /dev/null
CAT=$(as "$A" "$A_SLUG" "$BASE/api/info-page/categories" | jq -r '.data.categories[0].id')
# Bodies are built outside $(...): bash 3.2 (macOS) mangles escaped quotes nested in it.
BODY=$(jq -nc --arg c "$CAT" '{title: "X", slug: "x", category: $c, infoPageCategoryId: $c}')
check "foreign category on a post" "$(status "$B" "$B_SLUG" POST /api/blogs "$BODY")" "400"
check "foreign category on a page" "$(status "$B" "$B_SLUG" POST /api/info-page "$BODY")" "400"

# 3. duplicate slugs are a conflict, not a crash
json "$A" "$A_SLUG" POST /api/blogs '{"title":"Two","slug":"two","content":"x"}' > /dev/null
check "duplicate post slug on create" "$(status "$A" "$A_SLUG" POST /api/blogs '{"title":"One","slug":"one"}')" "409"
check "duplicate post slug on update" "$(status "$A" "$A_SLUG" PATCH /api/blogs/update/two '{"title":"Two","slug":"one"}')" "409"
json "$A" "$A_SLUG" POST /api/info-page '{"title":"P","slug":"p","published":true}' > /dev/null
check "duplicate page slug" "$(status "$A" "$A_SLUG" POST /api/info-page '{"title":"P","slug":"p"}')" "409"
json "$A" "$A_SLUG" POST /api/tags '{"name":"Other"}' > /dev/null
check "duplicate tag slug on update" "$(status "$A" "$A_SLUG" PATCH /api/tags/other '{"name":"Other","slug":"keep"}')" "409"
json "$A" "$A_SLUG" POST /api/info-page/categories '{"categoryName":"Second","categoryHandle":"second"}' > /dev/null
check "duplicate category handle on update" "$(status "$A" "$A_SLUG" PUT "/api/info-page/categories/$CAT" '{"categoryName":"S","categoryHandle":"second"}')" "409"

# 4. re-saving a published page keeps its original publish date
page() { as "$A" "$A_SLUG" "$BASE/api/info-page" | jq -r ".data.infoPages[0].$1"; }
PAGE_ID=$(page id); BEFORE=$(page publishedAt)
sleep 1
json "$A" "$A_SLUG" PUT "/api/info-page/$PAGE_ID" '{"title":"P2","slug":"p","published":true}' > /dev/null
check "publish date survives an edit" "$(page publishedAt)" "$BEFORE"

# 5. uploads: active content is never served inline from the dashboard origin
printf '<script>alert(1)</script>' > "$TMP/x.html"
printf '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>' > "$TMP/x.svg"
upload() { as "$A" "$A_SLUG" -F "file=@$1;type=$2" "$BASE/api/media-library/upload" | jq -r '.data.url'; }
header() { curl -s --max-time 30 -D - -o /dev/null "$BASE$1" | tr -d '\r' | grep -i "^$2:" | cut -d' ' -f2- || true; }
HTML_URL=$(upload "$TMP/x.html" text/html); SVG_URL=$(upload "$TMP/x.svg" image/svg+xml)
check "html is a download" "$(header "$HTML_URL" content-disposition)" "attachment"
check "svg keeps its type, so <img> works" "$(header "$SVG_URL" content-type)" "image/svg+xml"
for url in "$HTML_URL" "$SVG_URL"; do
  check "sandboxed: ${url##*/}" "$(header "$url" content-security-policy)" "default-src 'none'; style-src 'unsafe-inline'; sandbox"
  check "nosniff: ${url##*/}" "$(header "$url" x-content-type-options)" "nosniff"
done
check "upload without a form body" "$(status "$A" "$A_SLUG" POST /api/media-library/upload '{}')" "400"
check "media list with a bad page number" "$(status "$A" "$A_SLUG" GET '/api/media-library?page=abc')" "200"

# 6. a full page of 100 media ids stays inside D1's bound-parameter limit
IDS=$(jq -nc '{ids: [range(100) | "id-\(.)"]}')
check "media-library batch of 100" "$(status "$A" "$A_SLUG" POST /api/media-library/batch "$IDS")" "200"

# 7. public API: external covers and author images are usable URLs
json "$A" "$A_SLUG" POST /api/media-library '{"url":"https://img.example.com/c.png","filename":"c.png","mimeType":"image/png"}' > /dev/null
json "$A" "$A_SLUG" POST /api/blogs '{"title":"Cover","slug":"cover","published":true,"coverImage":"https://img.example.com/c.png"}' > /dev/null
json "$A" "$A_SLUG" POST /api/authors/create '{"name":"Ada","username":"ada","email":"ada@writers.test","image":"https://img.example.com/ada.png"}' > /dev/null
check "same external URL in another workspace" "$(status "$B" "$B_SLUG" POST /api/media-library '{"url":"https://img.example.com/c.png","filename":"c.png"}')" "201"
check "same external URL twice reuses the item" "$(status "$B" "$B_SLUG" POST /api/media-library '{"url":"https://img.example.com/c.png","filename":"c.png"}')" "200"
KEY=$(json "$A" "$A_SLUG" POST /api/keys | jq -r '.data.key')
v1() { curl -s --max-time 30 -H "Authorization: Bearer $KEY" "$BASE/api/v1$1"; }
check "external cover URL" "$(v1 /posts/cover | jq -r '.data.coverImage')" "https://img.example.com/c.png"
check "author image URL" "$(v1 /authors | jq -r '.data[0].image')" "https://img.example.com/ada.png"

# 8. account: weak passwords refused; a password change signs out other sessions
login() { curl -s --max-time 30 -o /dev/null -w '%{http_code}' -c "$1" -X POST "$BASE/api/auth/login" -H 'Content-Type: application/json' -d "{\"email\":\"$2\",\"password\":\"$3\"}"; }
me() { jq -nc --arg e "$1" --arg p "$2" '{username: "B", email: $e, currentPassword: "check-password-123", newPassword: $p}'; }
B_EMAIL="sec-b-$ID@test.dev"
login "$E" "$B_EMAIL" check-password-123 > /dev/null
BODY=$(jq -nc --arg e "new-$B_EMAIL" '{username: "B", email: $e}')
check "email change needs the password" "$(status "$B" "$B_SLUG" PATCH /api/admin/me "$BODY")" "400"
check "short new password" "$(status "$B" "$B_SLUG" PATCH /api/admin/me "$(me "$B_EMAIL" short)")" "400"
check "password change" "$(status "$B" "$B_SLUG" PATCH /api/admin/me "$(me "$B_EMAIL" another-password-456)")" "200"
check "this session stays signed in" "$(status "$B" "$B_SLUG" GET /api/admin/me)" "200"
check "other sessions are signed out" "$(status "$E" "$B_SLUG" GET /api/admin/me)" "401"

# 8b. API keys belong to owners: B joins workspace A as an editor
BODY=$(jq -nc --arg e "$B_EMAIL" '{email: $e, role: "editor"}')
json "$A" "$A_SLUG" POST /api/members "$BODY" > /dev/null
KEY_ID=$(as "$A" "$A_SLUG" "$BASE/api/keys" | jq -r '.data[0].id')
check "editor cannot list keys" "$(status "$B" "$A_SLUG" GET /api/keys)" "403"
check "editor cannot create a key" "$(status "$B" "$A_SLUG" POST /api/keys)" "403"
check "editor cannot revoke a key" "$(status "$B" "$A_SLUG" POST "/api/keys/$KEY_ID/revoke")" "403"
check "editor can still read content" "$(status "$B" "$A_SLUG" GET /api/blogs)" "200"

# 9. register does not leak database errors
BODY=$(jq -nc --arg e "sec-a-$ID@test.dev" --arg w "SecA $ID" '{name: "A", email: $e, password: "check-password-123", workspaceName: $w}')
DUP=$(curl -s --max-time 30 -X POST "$BASE/api/auth/register" -H 'Content-Type: application/json' -d "$BODY")
check "duplicate register is explained" "$(echo "$DUP" | jq -r '.message')" "Email or workspace name already exists"
check "register hides internals" "$(echo "$DUP" | jq -r 'has("detail")')" "false"

# 10. a trailing slash on the public API is served, not redirected (a redirect
#     fails a browser's CORS preflight)
check "trailing slash on the public API" "$(curl -s --max-time 30 -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $KEY" "$BASE/api/v1/posts/")" "200"

# 11. login is rate limited per network and account. The address is made up so repeat
#     runs do not add up; Cloudflare sets this header itself in production.
IP="10.$((RANDOM % 256)).$((RANDOM % 256)).$((RANDOM % 256))"
try() { curl -s --max-time 30 -o /dev/null -w '%{http_code}' -X POST "$BASE/api/auth/login" -H "CF-Connecting-IP: $1" -H 'Content-Type: application/json' -d "{\"email\":\"$2\",\"password\":\"$3\"}"; }
A_EMAIL="sec-a-$ID@test.dev"
for _ in 1 2 3 4; do try "$IP" "$A_EMAIL" wrong-password > /dev/null; done
check "right password after four wrong ones" "$(try "$IP" "$A_EMAIL" check-password-123)" "200"
CODES=$(for _ in 1 2 3 4 5 6 7 8; do try "$IP" "$A_EMAIL" wrong-password & done; wait)
check "parallel guesses stop at five" "$(echo "$CODES" | grep -o 401 | wc -l | tr -d ' ')" "5"
check "blocked even with the right password" "$(try "$IP" "$A_EMAIL" check-password-123)" "429"
check "another account is not blocked" "$(try "$IP" "$B_EMAIL" another-password-456)" "200"
check "another network is not blocked" "$(try "10.255.255.$((RANDOM % 256))" "$A_EMAIL" check-password-123)" "200"

echo "$PASSED passed, $FAILED failed"
[ "$FAILED" -eq 0 ]
