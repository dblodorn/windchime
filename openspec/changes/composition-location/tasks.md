# Tasks

## 1. API (dmbk-graphql-api, its own OpenSpec change and PR)

- [x] 1.1 Open a change there that adds an optional `place: ChimePlaceInput` (`city`, `region`, `country`, optional strings) to `DmbkSoundSaveChimeCompositionInput`, and a nullable `place: ChimePlace` to `ChimeComposition`. Verify with `openspec validate --strict` there.
- [x] 1.2 Validate `place` in the resolver and the collection validator: strings only, each trimmed, at most 64 characters, `country` two letters, empty parts dropped, an empty place stored as none. Verify with its tests: a valid place is stored; an over-long or wrong-typed part gives BAD_USER_INPUT.
- [x] 1.3 Keep `place` out of the fingerprint. Verify with a test: saving identical units without and then with a place returns one composition, `created: false` the second time, still with no place.
- [x] 1.4 Merge and deploy the API. Verify that the live schema shows `place` on `ChimeComposition` and that an old composition reads `place: null`.
- [x] 1.5 Coordinates follow-up (dmbk-graphql-api#57): optional `latitude`/`longitude` on the place, both or neither, stored exactly as given. Merge and deploy it. Verify that the live schema shows them on `ChimePlace`.

## 2. Schema and server

- [x] 2.1 Run `pnpm schema:pull` and commit `schemas/dmbk-graphql-api.graphql`. Verify that `pnpm relay` runs clean.
- [x] 2.2 Add `lib/server/place.ts` with `placeOf(req)`, as the design describes. Verify with a node script:
  - a decoded city (São Paulo);
  - country only;
  - a malformed escape drops only the city;
  - the point is kept exactly as given, and dropped when one number is missing, out of range or not a number;
  - no headers gives null;
  - anything without `VERCEL` set gives null.
- [x] 2.3 Add the `GET /api/place` route: same-origin only, answers `{ place }` with `no-store`, never contacts the API. Verify against `pnpm start` with `VERCEL=1` and hand-set headers: a same-origin request gets the place, a cross-origin one gets 403, and a request with no headers gets `{ place: null }`.
- [x] 2.4 Make `app/api/graphql/route.ts` always delete `variables.input.place`, and set it from `placeOf(req)` only for `withPlace: true` on `CompositionsSaveMutation`. Verify against a stub API server (`DMBK_GRAPHQL_API_URL`) for three cases:
  - a forged `input.place` is dropped;
  - `withPlace` with headers forwards the platform's place;
  - `withPlace` on another operation, or with no headers, forwards none.
- [x] 2.5 Pass `cacheConfig.metadata.withPlace` from `lib/relay/environment.ts` as `withPlace: true` in the posted body. Verify that the posted body carries it only for a commit that set it.

## 3. App

- [x] 3.1 Add `placeText(place)` to `lib/share.ts`, giving `NEAR <PARTS>` or null. Verify with a node script: full place, country only, and none.
- [x] 3.2 Build the ADD LOCATION? dialog beside `SaveButton` in `components/Compositions.tsx`:
  - SAVE opens it;
  - `LOOKING UP…`, then either the place with two buttons and a note that it will be public, or `NO LOCATION FOUND` with SAVE;
  - focus on the remembered answer (`windchime.savePlace`, try/catch), otherwise SAVE WITHOUT LOCATION;
  - CLOSE, Escape and an outside press save nothing;
  - a lookup once per visit, with failures forgotten.

  Verify in Playwright with `/api/place` and `/api/graphql` stubbed. Cover every scenario in specs/composition-location (asking, remembered answer, no place without a yes).
- [x] 3.3 Add `place` to the `Compositions_row` fragment, and show `placeText` on its own line under the date in each row. Verify in Playwright: a row with a place shows it and includes it in its button's name; a row without one shows no location.
- [x] 3.4 Make sure SHARE never sets `withPlace` and never opens the dialog. Verify in Playwright: a remembered "yes" plus SHARE posts no `withPlace` and opens no dialog.
- [x] 3.5 Add `place` to `CompositionPageQuery`. Draw the place under the title in `opengraph-image.tsx`, and add ` · NEAR …` to the description in `generateMetadata`. Verify against `pnpm start` with a stubbed API: the card PNG for a composition with a place shows the line, its `og:description` includes it, and one without a place mentions none.

## 4. Docs and checks

- [x] 4.1 Add a changelog FEATURE entry ("SAVE can add your approximate location (city, region) to a composition, if you choose") and update CLAUDE.md:
  - the COMPOSITIONS panel, the route and the layout entries;
  - `lib/server/place.ts` and `app/api/place`;
  - the testing note on hand-set headers.

  Verify that `/changelog` shows the entry.
- [x] 4.2 Run `pnpm typecheck` and `pnpm build`, both passing.
- [ ] 4.3 Check on a Vercel preview:
  - the dialog shows a real place;
  - a save with location shows it in the row and the card;
  - a `curl` with forged `x-vercel-ip-city` gets the real place from `/api/place`, not the forged one.
- [ ] 4.4 Wait for windchime#44 to be merged before archiving, because the `composition-routes` and `saved-compositions` deltas build on its specs. Verify that `openspec validate composition-location --strict` no longer reports that archive would refuse the delta.
