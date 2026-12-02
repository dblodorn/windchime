# Proposal

## Why

Saved compositions are anonymous, so the public list says nothing about where they come from. A rough place ("NEAR OAKLAND, CA, US") makes the list feel like a map of people playing, and it can be offered without accounts or new services. Vercel already reads an approximate location from the visitor's IP on every request. It must stay opt-in: it is personal data on an otherwise anonymous entry.

## What Changes

- SAVE opens a small popup before saving. It shows the place the server guesses for the visitor and offers two ways forward:
  - SAVE WITH LOCATION;
  - SAVE WITHOUT LOCATION, the default and the one that has focus.
  Closing the popup (CLOSE, Escape, a press outside it) saves nothing. When the server has no place for the visitor, the popup says so and only SAVE is offered.
- The popup asks on every SAVE. It preselects the visitor's last answer, kept in `localStorage`. The place itself is never stored in the browser.
- The guess comes from Vercel's geolocation headers (city, region, country, and a point: latitude and longitude, stored exactly as given so a map of compositions over time can be drawn later), read by the app's server when the popup opens and again when the save is sent. The browser never sends a place, so no one can type one in. The IP is still never stored.
- A save with location carries `place` (city, region and country, each optional, and the point when the platform gives one) to the API. The COMPOSITIONS rows show it under the title, as `NEAR <CITY>, <REGION>, <COUNTRY>`, with whatever parts are present. A composition's own address, `/c/<id>`, shows it too: in the share card under the title, and in the page's description metadata. The page itself has no heading to put it in.
- SHARE never attaches a place. It saves without asking, because its clipboard write must start inside the click and a popup would break that.
- A changelog FEATURE entry.
- Needs a companion change in dmbk-graphql-api:
  - an optional `place` on the save input and on `ChimeComposition`;
  - kept out of the fingerprint, so the same units saved with and without a place are still one composition (whichever was stored first keeps its place).

## Capabilities

### New Capabilities
- `composition-location`: what the visitor's approximate place is (where it comes from, which parts, how it is shown), the SAVE popup that asks for it, the remembered answer, and the rule that no place is attached without a yes.

### Modified Capabilities
- `composition-routes` (in main specs once windchime#44 is merged): the share card and the page's description include the place when the composition has one.
- `saved-compositions`:
  - SAVE goes through the popup.
  - Rows show the place when a composition has one.
  - The route may add the visitor's place to a save, only when the save asks for it.

## Impact

- `components/Compositions.tsx`:
  - the popup;
  - the SAVE mutation gains a `withPlace` flag;
  - the list fragment fetches `place`.
- `app/api/graphql/route.ts` and `lib/server/api.ts`: read `x-vercel-ip-city` (URL-encoded), `x-vercel-ip-country-region` and `x-vercel-ip-country` for a save that asks for it, and pass them as the `place` variable.
- A new same-origin `GET /api/place` route answers the popup with the visitor's place (`no-store`) and nothing else.
- `schemas/dmbk-graphql-api.graphql` refreshed after the API change ships. Relay persisted operations regenerated.
- `app/c/[id]/CompositionPage.ts` (the query fetches `place`), `opengraph-image.tsx` (one more line under the title), the page's `generateMetadata` (description).
- `lib/changelog.ts`, `CLAUDE.md`.
- dmbk-graphql-api: schema, resolver, collection validator, its own spec. It must be deployed first.
- Testing: `next start` has no geolocation headers, so Playwright stubs `/api/place` and the save. The route is tested with hand-set headers. Real values can only be seen on a Vercel preview.
- Not in scope: editing or removing a place after saving, and the map itself (the point is stored for it, never shown yet).
