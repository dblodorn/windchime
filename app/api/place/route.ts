// The visitor's approximate place, for SAVE's ADD LOCATION? dialog: GET → { place } (null when unknown or off
// Vercel), read from the platform's headers by lib/server/place.ts. Same-origin only, never cached, never stored,
// and it doesn't contact the dmbk API. The save itself reads the place again on the server (app/api/graphql).
import { isSameOrigin } from "../../../lib/server/origin.ts";
import { placeOf } from "../../../lib/server/place.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

export function GET(req: Request) {
  if (!isSameOrigin(req)) return Response.json({ error: "FORBIDDEN" }, { status: 403, headers: NO_STORE });
  return Response.json({ place: placeOf(req.headers) }, { headers: NO_STORE });
}
