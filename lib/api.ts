import { readJson } from "./read-json";

export async function apiFetch<T = unknown>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const apiBase = "/api";
  const url = `${apiBase}${path.startsWith("/") ? path : `/${path}`}`;

  // FormData needs the browser to set its own multipart Content-Type.
  const headers = new Headers(options?.headers);
  if (typeof options?.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { credentials: "include", ...options, headers });

  if (res.status === 401) {
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    return new Promise(() => {});
  }

  if (!res.ok) {
    const body = await readJson(res).catch(() => null);
    throw new Error(body?.message || body?.error || "Something went wrong");
  }

  return readJson<T>(res);
}
