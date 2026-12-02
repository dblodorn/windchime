// Server-only: whether a request comes from this app's own pages. Browsers send Sec-Fetch-Site on every fetch;
// Origin against Host is the fallback. A request with neither is refused, so the check can't be skipped by leaving
// headers out. Used by app/api/graphql and app/api/place.
export function isSameOrigin(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}
