// `?next=` comes from the address bar, so only same-site paths are honoured:
// "https://evil.test", "//evil.test" and "javascript:…" all fall back.
export function safeNext(next: string | null, fallback = "/dashboard") {
  if (!next?.startsWith("/")) return fallback;
  try {
    const url = new URL(next, "https://local.invalid");
    return url.origin === "https://local.invalid" ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
