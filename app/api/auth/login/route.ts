import { env } from "cloudflare:workers";
import { createSession, sessionCookie, UNKNOWN_USER_HASH, verifyPassword } from "@/lib/server/auth";
import { countLoginAttempt } from "@/lib/server/login-limit";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: string; password?: string } | null;
  const email = body?.email?.trim().toLowerCase();
  if (!email || !body?.password) return Response.json({ message: "Email and password are required" }, { status: 400 });
  const attempt = await countLoginAttempt(request, email);
  if (attempt.retryAfter > 0) {
    const minutes = Math.ceil(attempt.retryAfter / 60);
    return Response.json(
      { message: `Too many login attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.` },
      { status: 429, headers: { "Retry-After": String(attempt.retryAfter) } },
    );
  }
  const user = await env.DB.prepare("SELECT id, password_hash, disabled_at FROM users WHERE email = ?").bind(email).first<{ id: string; password_hash: string | null; disabled_at: string | null }>();
  const valid = await verifyPassword(body.password, user?.password_hash ?? UNKNOWN_USER_HASH);
  if (!user?.password_hash || !valid) return Response.json({ message: "Invalid email or password" }, { status: 401 });
  await attempt.clear();
  if (user.disabled_at) return Response.json({ message: "This account has been suspended. Contact support." }, { status: 403 });
  const session = await createSession(user.id);
  const response = Response.json({ data: { ok: true } });
  response.headers.append("set-cookie", `${sessionCookie(session.token, session.expiresAt).name}=${session.token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 86_400}${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`);
  return response;
}
