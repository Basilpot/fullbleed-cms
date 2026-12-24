import { env } from "cloudflare:workers";

const encoder = new TextEncoder();
const SESSION_DAYS = 30;
export const MIN_PASSWORD_LENGTH = 12;

// Checked when an email has no account, so a login attempt costs the same either
// way and response time doesn't reveal which emails exist.
export const UNKNOWN_USER_HASH = `pbkdf2$${btoa("fullbleed-nobody")}$${"0".repeat(64)}`;

export type Session = { id: string; email: string; name: string; is_platform_admin: number; workspace_id: string; workspace_name: string; workspace_slug: string; role: "owner" | "editor" };

function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function sha256(value: string) {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

async function passwordKey(password: string, salt: Uint8Array<ArrayBuffer>) {
  const base = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100_000 }, base, 256);
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${btoa(String.fromCharCode(...salt))}$${hex(await passwordKey(password, salt))}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [algorithm, saltBase64, expected] = stored.split("$");
  if (algorithm !== "pbkdf2" || !saltBase64 || !expected) return false;
  const salt = Uint8Array.from(atob(saltBase64), (char) => char.charCodeAt(0));
  const actual = hex(await passwordKey(password, salt));
  if (actual.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < actual.length; index += 1) mismatch |= actual.charCodeAt(index) ^ expected.charCodeAt(index);
  return mismatch === 0;
}

export async function createSession(userId: string) {
  const token = `kb_sess_${crypto.randomUUID().replaceAll("-", "")}`;
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ? AND datetime(expires_at) <= CURRENT_TIMESTAMP").bind(userId),
    env.DB.prepare("INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)")
      .bind(crypto.randomUUID(), userId, await sha256(token), expiresAt),
  ]);
  return { token, expiresAt };
}

// Cookie holding the slug of the workspace the browser last opened. Only a
// hint for where to land after login; membership is always re-checked.
export const LAST_WORKSPACE_COOKIE = "fullbleed_workspace";

// With `slug`, the session scoped to that workspace (null if not a member).
// Without it, the default workspace: one the user owns first, newest first.
export async function sessionFor(token?: string, slug?: string) {
  if (!token) return null;
  const scoped = slug?.trim().toLowerCase() || null;
  return env.DB.prepare(`SELECT users.id, users.email, users.name, users.is_platform_admin,
      memberships.workspace_id, workspaces.name AS workspace_name, workspaces.slug AS workspace_slug, memberships.role
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    JOIN memberships ON memberships.user_id = users.id
    JOIN workspaces ON workspaces.id = memberships.workspace_id
    WHERE sessions.token_hash = ? AND datetime(sessions.expires_at) > CURRENT_TIMESTAMP
      AND users.disabled_at IS NULL AND (? IS NULL OR workspaces.slug = ?)
    ORDER BY memberships.role = 'owner' DESC, memberships.created_at DESC, memberships.rowid DESC LIMIT 1`)
    .bind(await sha256(token), scoped, scoped).first<Session>();
}

// Where to land: the last-opened workspace if still a member, else the default.
export async function landingSessionFor(token?: string, lastSlug?: string) {
  return (lastSlug ? await sessionFor(token, lastSlug) : null) ?? sessionFor(token);
}

export type WorkspaceSummary = { slug: string; name: string; role: "owner" | "editor" };

// Every workspace the session's user belongs to, for the workspace switcher.
export async function workspacesFor(token?: string) {
  if (!token) return [];
  const { results } = await env.DB.prepare(`SELECT workspaces.slug, workspaces.name, memberships.role
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    JOIN memberships ON memberships.user_id = users.id
    JOIN workspaces ON workspaces.id = memberships.workspace_id
    WHERE sessions.token_hash = ? AND datetime(sessions.expires_at) > CURRENT_TIMESTAMP AND users.disabled_at IS NULL
    ORDER BY memberships.role = 'owner' DESC, workspaces.name COLLATE NOCASE`)
    .bind(await sha256(token)).all<WorkspaceSummary>();
  return results;
}

export async function deleteSession(token?: string) {
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
}

export function sessionCookie(token: string, expiresAt: string) {
  return { name: "fullbleed_session", value: token, httpOnly: true, sameSite: "lax" as const, secure: true, path: "/", expires: new Date(expiresAt) };
}
