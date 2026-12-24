import { env } from "cloudflare:workers";
import { sha256 } from "@/lib/server/auth";

const WINDOW_SECONDS = 15 * 60;
const MAX_PER_ACCOUNT = 5;
const MAX_PER_NETWORK = 50;

// One IPv6 customer usually holds a whole /64, so count that as one caller.
function network(request: Request) {
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::");
  const groups = head.split(":");
  if (tail !== undefined) {
    const after = tail ? tail.split(":").length : 0;
    while (groups.length + after < 8) groups.push("0");
  }
  return groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, "") || "0").join(":");
}

// Counts the attempt before the password is checked, so parallel guesses cannot all
// pass. Limits are per network: a limit on the email alone would let anyone lock a
// person out of their account.
export async function countLoginAttempt(request: Request, email: string) {
  const from = network(request);
  const [accountKey, networkKey] = await Promise.all([sha256(`${from}|${email}`), sha256(from)]);
  const now = Math.floor(Date.now() / 1000);
  const count = (key: string) =>
    env.DB.prepare(
      `INSERT INTO login_attempts (key, count, reset_at) VALUES (?, 1, ?)
       ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count, reset_at`,
    ).bind(key, now + WINDOW_SECONDS);
  const [, account, all] = await env.DB.batch<{ count: number; reset_at: number }>([
    env.DB.prepare("DELETE FROM login_attempts WHERE reset_at <= ?").bind(now),
    count(accountKey),
    count(networkKey),
  ]);

  const blocked = [
    { row: account.results[0], max: MAX_PER_ACCOUNT },
    { row: all.results[0], max: MAX_PER_NETWORK },
  ].filter(({ row, max }) => row.count > max);

  return {
    retryAfter: Math.max(0, ...blocked.map(({ row }) => row.reset_at - now)),
    // Only wrong passwords should count.
    clear: () =>
      env.DB.batch([
        env.DB.prepare("DELETE FROM login_attempts WHERE key = ?").bind(accountKey),
        env.DB.prepare("UPDATE login_attempts SET count = count - 1 WHERE key = ? AND count > 0").bind(networkKey),
      ]),
  };
}
