// Server-only: the visitor's approximate place, from the headers Vercel adds to every request it forwards
// (x-vercel-ip-city, URL-encoded; x-vercel-ip-country-region, an ISO 3166-2 subdivision code; x-vercel-ip-country,
// ISO 3166-1 alpha-2; x-vercel-ip-latitude / -longitude, decimal degrees). Off Vercel (next start, any other host)
// anyone can send those headers, so they are read only when VERCEL is set: elsewhere there is no place. The point
// is kept exactly as given (never rounded), and only with both numbers in range. The browser never supplies a place.

export interface Place {
  city?: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

const MAX_PART = 64; // the API's limit

function part(raw: string | null, decode = false): string | undefined {
  if (!raw) return undefined;
  let text = raw;
  if (decode) {
    try { text = decodeURIComponent(raw); } catch { return undefined; } // a malformed escape drops the part, not the place
  }
  text = text.trim();
  return text && text.length <= MAX_PART ? text : undefined;
}

function degrees(raw: string | null, limit: number): number | undefined {
  if (!raw?.trim()) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : undefined;
}

export function placeOf(headers: Headers, onVercel = !!process.env.VERCEL): Place | null {
  if (!onVercel) return null;
  const country = part(headers.get("x-vercel-ip-country"))?.toUpperCase();
  const latitude = degrees(headers.get("x-vercel-ip-latitude"), 90);
  const longitude = degrees(headers.get("x-vercel-ip-longitude"), 180);
  const place: Place = {
    city: part(headers.get("x-vercel-ip-city"), true),
    region: part(headers.get("x-vercel-ip-country-region")),
    country: country && /^[A-Z]{2}$/.test(country) ? country : undefined,
    ...(latitude !== undefined && longitude !== undefined ? { latitude, longitude } : {}),
  };
  const kept = Object.fromEntries(Object.entries(place).filter(([, v]) => v !== undefined)) as Place;
  return Object.keys(kept).length ? kept : null;
}
