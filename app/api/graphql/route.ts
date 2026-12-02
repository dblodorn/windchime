// The browser's only way to the dmbk GraphQL API (graphql.dmbk.network): POST { id, variables } → the API's answer.
// The API wants this app's key as `x-api-key`, and the key lives only in the server's env (DMBK_GRAPHQL_API_KEY).
// Only operations the Relay compiler persisted from this app's source are forwarded, by id: forwarding query text
// would let anything that can make a same-origin request run any operation the key allows. The visitor's IP goes
// along as `x-end-user-ip`, which keys the API's per-visitor save limit. No cookie or other header is forwarded.
// A place never comes from the browser: `input.place` is dropped from every request, and only a save posted with
// `withPlace: true` (the visitor's SAVE WITH LOCATION) gets the place the platform gives for this request.
import { persistedText, runPersisted } from "../../../lib/server/api.ts";
import { isSameOrigin } from "../../../lib/server/origin.ts";
import { placeOf } from "../../../lib/server/place.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const answer = (status: number, body: unknown) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status: number, code: string, message: string, headers: Record<string, string> = {}) =>
  Response.json({ data: null, errors: [{ message, extensions: { code } }] }, { status, headers: { "cache-control": "no-store", ...headers } });

// Vercel puts the visitor first in x-forwarded-for. The API checks that it is an IP address.
const visitorIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || null;

const isSave = (text: string) => /^mutation CompositionsSaveMutation\b/.test(text);

/** The variables to forward: the browser's, without any place, plus the platform's place for a save that asks for it. */
function withServerPlace(req: Request, text: string, variables: object, wantsPlace: boolean): object {
  const vars = variables as { input?: unknown };
  if (!vars.input || typeof vars.input !== "object") return variables;
  const { place: _dropped, ...input } = vars.input as Record<string, unknown>;
  const place = wantsPlace && isSave(text) ? placeOf(req.headers) : null;
  return { ...vars, input: place ? { ...input, place } : input };
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return refuse(403, "FORBIDDEN", "Cross-origin requests are not accepted.");

  let body: { id?: unknown; variables?: unknown; withPlace?: unknown } | null;
  try { body = await req.json(); } catch { body = null; }
  // A body with query text and no id lands here too.
  const id = body && typeof body.id === "string" ? body.id : null;
  const text = id ? persistedText(id) : undefined;
  if (!id || !text) return refuse(400, "PERSISTED_QUERY_NOT_FOUND", "Unknown operation.");
  const posted = body!.variables && typeof body!.variables === "object" ? body!.variables : {};
  const variables = withServerPlace(req, text, posted, body!.withPlace === true);

  const { status, json, retryAfter } = await runPersisted(id, variables, { ip: visitorIp(req) });
  return retryAfter ? Response.json(json, { status, headers: { "cache-control": "no-store", "retry-after": retryAfter } }) : answer(status, json);
}

export function GET() {
  return refuse(405, "METHOD_NOT_ALLOWED", "Use POST.", { allow: "POST" });
}
