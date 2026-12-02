# Spec Delta

## MODIFIED Requirements

### Requirement: Saving a composition
SAVE SHALL first ask whether to add the visitor's place, as `composition-location` describes, and SHALL save nothing when that dialog is dismissed. Its save buttons SHALL save every unit of the current composition (the same settings, instrument, root note and external-synth patch reference included, position and stacking order a share link carries; never SOUND on/off, OUTPUT, the audio output device, the MIDI port, the SEND options, or a patch's bytes or name) to the public list, anonymously: no account, name or text is asked for or sent. It SHALL send this browser's device key with the units (see "Device key"). Any root note from C-1 to B8 SHALL be saveable, and any patch reference a unit can hold SHALL be saveable. A composition SHALL carry no place unless the visitor chose `SAVE WITH LOCATION`; a place SHALL NOT make two compositions with the same units different entries. While a save is in progress SAVE SHALL read `SAVING…` and be disabled. On success it SHALL read `SAVED` for about 1.5 seconds. The saved composition SHALL appear at the top of the list with the title the API gave it. Saving a composition identical to one already in the list SHALL show that existing entry instead of adding a second; compositions that differ only in their units' OUTPUT are identical. A composition with no unit on an external synth SHALL send the same units as it did before this change, so a composition saved before this change and saved again unchanged is recognized as the same entry. When the save fails, the panel SHALL show a one-line message in plain text: `TOO MANY SAVES, TRY LATER` when the API rate-limits it, and `COULD NOT SAVE` otherwise. The composition on the page SHALL be unchanged either way. SAVE and SHARE SHALL draw from the same save budget the API keeps per visitor.

#### Scenario: Save
- **WHEN** the user arranges two units, presses SAVE and then SAVE WITHOUT LOCATION
- **THEN** a new entry with the title the API gave it appears at the top of the list, marked YOURS, and the button shows `SAVED` briefly

#### Scenario: Save again
- **WHEN** the user saves twice without changing anything, once with location and once without
- **THEN** the list still holds one entry for that composition

#### Scenario: Saved before, saved again
- **WHEN** a composition saved before this change is loaded and saved again without changes
- **THEN** the list still holds one entry for it, and it is not marked YOURS

#### Scenario: OUTPUT is not saved
- **WHEN** the user saves a composition with units on OUTPUT `3–4` and `7`, changes them to `1–2`, and saves again
- **THEN** the list still holds one entry for that composition, and the data sent to the API holds no output or device field

#### Scenario: Rate-limited
- **WHEN** the API refuses a save as rate-limited
- **THEN** the panel shows `TOO MANY SAVES, TRY LATER`, and nothing else changes

#### Scenario: Save a furin
- **WHEN** the user saves a composition with a FURIN BELL unit and then loads it from the list
- **THEN** that unit loads as a FURIN BELL with its settings, and the data sent to the API marked it as a furin

#### Scenario: Save extreme root notes
- **WHEN** the user saves a composition with units at root notes C-1 and B8 and then loads it from the list
- **THEN** the save succeeds, and the units load at C-1 and B8

#### Scenario: Save an external synth
- **WHEN** the user saves a composition with a unit on CASIO VZ-10M with patch KILLER ORGAN and another on CASIO VZ-10M with INIT, then loads it from the list
- **THEN** the units load on CASIO VZ-10M with KILLER ORGAN and INIT, and the data sent to the API held each unit's synth and patch id and no patch bytes or name

#### Scenario: Patch changes the composition
- **WHEN** the user saves a composition, changes one VZ-10M unit's patch, and saves again
- **THEN** the list holds two entries

### Requirement: Browsing saved compositions
When the panel opens, it SHALL fetch the newest 20 visible compositions and show each as one row, a button whose accessible name begins with the composition's title. Each row SHALL show the title and the save date, and, for a composition saved with a place, the place as `composition-location` shows it; it SHALL NOT show the unit count. A row for a composition that is yours (see "Device key") SHALL also show a `YOURS` badge. MORE SHALL fetch the next 20 and append them. While a fetch is in progress the list SHALL show `LOADING…`. When it fails, it SHALL show `COULD NOT LOAD` with a RETRY button.

Above the list, a group named `SHOW` SHALL hold two toggle buttons, ALL (pressed by default) and YOURS. YOURS SHALL be disabled while this browser has no device key; pressed, the list SHALL hold only compositions that are yours, newest first, with MORE as above. Pressing ALL SHALL show every visible composition again.

The page at `/` SHALL NOT contact the API before the panel is first opened, SAVE is pressed or SHARE is activated.

#### Scenario: First open
- **WHEN** the panel is opened for the first time
- **THEN** up to 20 rows appear, newest first, and MORE is shown only if more exist

#### Scenario: Row text
- **WHEN** the list shows a three-unit composition
- **THEN** its row shows the title and the save date, and no `3 CHIMES` text

#### Scenario: Row with a place
- **WHEN** the list shows a composition saved with the place OAKLAND, CA, US
- **THEN** its row shows `NEAR OAKLAND, CA, US` with the title and the save date, and a row for a composition without a place shows no location

#### Scenario: Yours
- **WHEN** this browser has saved two compositions and shared one, and the visitor presses YOURS
- **THEN** the list holds exactly those three, each with the YOURS badge

#### Scenario: No key yet
- **WHEN** a browser that has never saved or shared opens the panel
- **THEN** YOURS is disabled, ALL is pressed, and no row shows the YOURS badge

#### Scenario: No network on load
- **WHEN** the page loads at `/` and the panel, SAVE and SHARE are never used
- **THEN** no request is made to the GraphQL route

#### Scenario: API down
- **WHEN** the API cannot be reached as the panel opens
- **THEN** the list shows `COULD NOT LOAD` and RETRY, and the chimes keep running

### Requirement: Server route to the API
The browser SHALL reach the dmbk GraphQL API only through this app's own route, which SHALL:
- accept only same-origin POST requests carrying the id of an operation compiled from this app's source;
- refuse anything else (query text, unknown ids, other methods, cross-origin requests) without contacting the API;
- forward the operation with windchime's API key and the visitor's IP (from the platform's forwarded-for header);
- for a save that asks for the visitor's place, add the place the platform gives for that request, and for any other request add none;
- forward no cookie and no other request header;
- answer with the API's response;
- report an unreachable API as a GraphQL error with code `API_UNAVAILABLE`.

A place in the request's own variables SHALL be dropped before forwarding. The API key SHALL exist only in the server's environment and SHALL never reach the browser.

#### Scenario: Unknown operation
- **WHEN** a script on the page posts query text, or an id the compiler did not write, to the route
- **THEN** the route answers with an error and makes no request to the API

#### Scenario: Cross-origin
- **WHEN** another site posts a valid operation id to the route
- **THEN** the route refuses it with `FORBIDDEN`

#### Scenario: Place comes from the platform
- **WHEN** a save asking for the visitor's place is posted with a place of its own in its variables, from a visitor the platform places in OAKLAND, CA, US
- **THEN** the API receives OAKLAND, CA, US as the place, and not the posted one

#### Scenario: No place unless asked
- **WHEN** a save that does not ask for the visitor's place is posted
- **THEN** the API receives no place

#### Scenario: Key stays server-side
- **WHEN** the page's scripts and every response the browser receives are searched for the API key
- **THEN** it is not found
