# Design

## Context

See proposal.md for why. The behaviour is in specs/composition-location, plus the changes to saved-compositions and composition-routes.

How a save reaches the API today:
- `SaveButton` and `shareComposition` in `components/Compositions.tsx` commit `CompositionsSaveMutation` (`$input: DmbkSoundSaveChimeCompositionInput!`).
- The Relay network layer (`lib/relay/environment.ts`) posts `{ id, variables }` to `app/api/graphql/route.ts`.
- The route forwards persisted operations through `runPersisted` in `lib/server/api.ts`, adding the key and the visitor's IP. It already reads platform headers (`x-forwarded-for`).

Vercel adds these headers to every request:
- `x-vercel-ip-city`, URL-encoded;
- `x-vercel-ip-country-region`, an ISO 3166-2 subdivision code such as `CA`;
- `x-vercel-ip-country`, ISO 3166-1 alpha-2;
- `x-vercel-ip-latitude` and `x-vercel-ip-longitude`, decimal degrees.

`next start` locally sends none of them. The `/` page is prerendered, so the place can't be rendered into it.

## Goals / Non-Goals

**Goals:**
- Only the server ever writes a place to the API.
- One mutation and one code path for saving. SHARE is untouched.
- Testable without Vercel.

**Non-Goals:**
- A GeoIP database or third-party lookup.
- Caching the place on the server.
- Showing the place anywhere but the rows, the `/c/<id>` card and its description.

## Decisions

**1. Read the place from Vercel's headers in one server helper.** `lib/server/place.ts` exports `placeOf(req): { city?, region?, country?, latitude?, longitude? } | null`.
- The point is parsed with `Number`. It is kept only when both numbers are finite and in range, and is never rounded (the user's call: a small town keeps its own point; dmbk-graphql-api#57 stores it as given).
- It reads the three headers and `decodeURIComponent`s the city. A malformed escape drops the city, not the request.
- It trims each part, caps it at 64 characters, and drops empty parts.
- It returns null when no part and no point is left.
- It reads the headers only when `process.env.VERCEL` is set. Elsewhere, including `next start`, it returns null, so a client can't forge them off-platform.
- *Alternatives:* `geolocation()` from `@vercel/functions` does the same three reads, at the cost of a dependency. A GeoIP service would add a key, a request and cost.

**2. `GET /api/place` answers the dialog.**
- It runs the same same-origin check as the GraphQL route.
- It answers `{ place }` (null when unknown) with `cache-control: no-store`.
- It never contacts the API.
- The dialog looks the place up once per page visit. A failed lookup is forgotten and shows as `NO LOCATION FOUND`.
- *Alternative:* returning the place from the save itself (save first, ask after) would store a place before the yes.

**3. The yes travels outside the variables; the route writes `input.place` itself.**
- `CompositionsSaveMutation` stays the one save mutation. The API change adds an optional `place: ChimePlaceInput` (`city`, `region`, `country`, all optional strings) to `DmbkSoundSaveChimeCompositionInput`. The app never sets it.
- SAVE WITH LOCATION commits with `cacheConfig: { metadata: { withPlace: true } }`. The network layer turns that into `withPlace: true` in the posted body, next to `id` and `variables`.
- For every request, the route deletes `variables.input.place` before forwarding. Only when `withPlace === true` and the operation is `CompositionsSaveMutation`, matched by the persisted text's operation name, does it set `input.place = placeOf(req)`. When that is null, nothing is set.
- *Alternatives:*
  - A second persisted mutation for saving with a place would duplicate the updater and the row fragment.
  - Letting the browser send the place it was shown would make the place forgeable.

**4. The dialog lives in `Compositions.tsx`, beside `SaveButton`.**
- It uses the package's `Dialog`, as the MIDI and AUDIO dialogs do. It is controlled and nested in the COMPOSITIONS sheet, so Radix's layer stack gives it Escape and outside presses first.
- SAVE opens it and starts the lookup. CLOSE, Escape and outside presses close it without committing.
- `onOpenAutoFocus` focuses the remembered button: `windchime.savePlace`, `"yes"` or `"no"`, read and written in try/catch. Pressing a save button writes it.
- The place is held in component state only.
- The SAVING… / SAVED / error states stay on SAVE in the footer, as today.

**5. Rows and the composition page.**
- The `Compositions_row` fragment and `CompositionPageQuery` add `place { city region country }`. The point is stored but not fetched, since nothing shows it yet.
- One shared formatter, `placeText(place)`, lives in `lib/share.ts` next to the other composition helpers. It gives `NEAR OAKLAND, CA, US`, or null.
- **Row:** the place goes on its own line under the date, inside the row's button, so it is part of the button's accessible name.
- **Card:** `opengraph-image.tsx` draws the place as one line under the title, in the same Knif Mono at a smaller size.
- **Page description:** `generateMetadata` uses `<TITLE> · NEAR …`.

**6. The API change goes first, in its own repo and OpenSpec change.**
- `place` is stored on the composition document.
- It is left out of the fingerprint, so an identical save returns the stored composition with its place unchanged (the spec's "first keeps it").
- `ChimeComposition.place` is nullable.
- The API validates `place`: strings only, each at most 64 characters, and country two letters.
- The app then runs `pnpm schema:pull` and `pnpm relay`.

## Risks / Trade-offs

- [The guess is wrong: VPNs, Private Relay, carrier hubs] → It is shown as "NEAR", the visitor sees it before agreeing, and SAVE WITHOUT LOCATION is always there.
- [Vercel stops sending or renames the headers] → `placeOf` returns null, the dialog says `NO LOCATION FOUND`, and saving still works.
- [A forged `x-vercel-ip-*` header] → On Vercel, its edge sets these headers itself; elsewhere `placeOf` ignores them. To verify on a preview: send a forged header with curl and check `/api/place`.
- [The place shown in the dialog differs from the one saved: the IP changed between lookup and save] → Rare, and the saved one is the true one for that request. The spec says the saved place is the save request's own.
- [An extra click on every SAVE] → The user chose this. Focus on the remembered answer makes it one key press.
- [The spec deltas depend on windchime#44] → The archive waits for #44's merge; implementation doesn't.

## Migration Plan

1. dmbk-graphql-api: add `place` (schema, validator, resolver, spec) and deploy. Existing compositions read `place: null`.
2. windchime: schema pull, the helper and routes, the dialog, rows, card, changelog. Check the real headers on a Vercel preview.
3. Rollback: revert the windchime PR. Stored places stay in the API, unused. The API field is optional, so the older app keeps working against the newer API.
