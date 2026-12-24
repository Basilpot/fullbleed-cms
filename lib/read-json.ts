// Parses a dashboard API response. The Workers types declare `Response.json()` as
// `Promise<unknown>`; the dashboard's payloads are untyped, so say that in one place.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function readJson<T = any>(response: Response): Promise<T> {
  return (await response.json()) as T;
}
