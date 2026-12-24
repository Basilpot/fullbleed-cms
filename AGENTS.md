# Fullbleed

Multitenant CMS on Cloudflare Workers. vinext (Next.js 16 App Router, React 19) + Hono + D1 + R2, Tailwind CSS 4, shadcn/ui (new-york, `@/*` → package root).

```sh
pnpm dev              # vinext dev (localhost:3001, falls back if taken)
pnpm build            # vinext build
pnpm lint             # eslint (next/core-web-vitals + typescript); no-explicit-any is warn
pnpm typecheck        # tsc --noEmit; must be clean
pnpm deploy           # vinext-cloudflare deploy
```

Local D1: `pnpm exec wrangler d1 migrations apply fullbleed --local`. Note the CLI and the vinext dev server keep **separate** local DB files under `.wrangler/state/v3/d1/miniflare-D1DatabaseObject/` — apply migrations to whichever one your running server reads.

## Architecture

- **One worker serves everything.** There is no separate API server and no dev proxy. `api/app.ts` is a Hono app mounted at `/api`; `app/api/[[...path]]/route.ts` forwards every `/api/*` request into `api.fetch(request, env)`. Dev and prod run the same `api/app.ts`.
- API route modules: `api/cms.ts`, `api/media.ts`, `api/memberships.ts` (members), `api/platform.ts` (platform admin), `api/workspace.ts` (`workspaceFor`), plus `lib/server/public-api.ts` for the public `/api/v1/*` storefront API.
- **Auth**: PBKDF2 passwords + `fullbleed_session` cookie (`lib/server/auth.ts`). `sessionFor(token, slug?)` and `workspaceFor(c, slug?)` resolve the caller. One account per email; a person in several workspaces switches with the **workspace switcher** in the rail (`components/workspace-switcher.tsx`, list from `workspacesFor`). With no `slug` they fall back to the caller's default workspace: one they **own** first, then newest (`role = 'owner' DESC, created_at DESC, rowid DESC`). After login, `landingSessionFor` prefers the `fullbleed_workspace` cookie (last-opened slug, written by `components/remember-workspace.tsx`) if still a member. `workspaceFor` takes the slug from its argument, else `?workspace=`, else the same-origin `Referer` (`/workspace/<slug>/…`), so every dashboard fetch is scoped to the workspace page that made it without passing the slug by hand. Membership is still checked. This is how members of several workspaces manage each one.
- **Login limit**: `lib/server/login-limit.ts` counts attempts in `login_attempts` (5 per account + network, 50 per network, 15 minutes). A correct password clears the count.
- **Image uploads** go through `uploadMedia` in `lib/media.ts`, which shrinks images in the browser first (`lib/compress-image.ts`). The API stores what it receives.
- **Roles**: `owner` (full CRUD + member management + post authors + API keys) and `editor` (content only; `saveBlog` ignores `authorId` from editors). Platform admins (`users.is_platform_admin`) manage all users from `/admin`; they are not staff accounts.
- No outbound email. Members are created by owners; there are no invites or inquiries. Never fire work off a floating promise in a worker; `await` it or wrap it in `ctx.waitUntil()`. In-flight promises are dropped once the response returns.
- Caching: none server-side. Every `/api/*` response gets `Cache-Control: no-store` (middleware in `api/app.ts`; handlers that set their own, like media files, keep it). Edge cache and the vinext CDN adapter are off. API consumers own their caching.
- Dates: SQLite `CURRENT_TIMESTAMP` yields `YYYY-MM-DD HH:MM:SS` while JS `toISOString()` yields `YYYY-MM-DDTHH:MM:SSZ`. Compare with `datetime(col)` in SQL, or parse before comparing in JS — never raw string-compare the two formats.

## Routes

- `/login`, `/signup` (public). There is no invite flow: owners create member accounts (email + password) on the Members page and share the credentials themselves; no email is sent.
- `app/(dash)/[[...rest]]` resolves a bare dashboard path to `/workspace/<slug>/…`.
- `app/(dash)/workspace/[slug]/` holds dashboard, content, media, members, settings, API access. The layout re-resolves the session scoped to `[slug]`, so multi-workspace members are not bounced to their default workspace.
- Navigation is `lib/nav.ts` (`NAV_SECTIONS`) — add new pages there. `components/app-nav.tsx` draws it as a rail with a slide-out panel, or a bottom bar on phones; `components/page-header.tsx` draws each page's title, art and section tabs.
- `docs/ARCHITECTURE.md` is the detailed reference and is accurate; `DESIGN.md` is authoritative for UI work.

## Limits

`workspaces.member_limit` caps members (5 via `migrations/0008_member_limit.sql`; new workspaces pass it explicitly in `app/api/auth/register/route.ts` because SQLite can't `ALTER COLUMN … SET DEFAULT`). Enforced when adding a member in `api/memberships.ts`. There is no billing/plans UI yet.

## Checks

All scripts need a running server (`pnpm dev`, or `pnpm start` for wrangler on :8787) and drive it over HTTP:

```sh
scripts/members-check.sh          # add-member path: register -> owner creates member -> member logs in -> existing account -> member cap
scripts/content-check.sh          # two-workspace user: Referer scoping -> dashboard counts -> post tags -> inquiries removed
scripts/team-check.sh             # team profiles: CRUD -> validation -> workspace isolation -> public /api/v1/team -> position/reorder
scripts/media-check.sh
scripts/security-check.sh         # tenant isolation, upload headers, 4xx on bad input, password change signs out other sessions
scripts/pages-check.sh            # every page renders; run against the build too, some render errors are production-only
```
