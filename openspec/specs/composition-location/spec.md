# composition-location Specification

## Purpose
Lets a visitor attach their approximate place (city, region, country, guessed from their IP by the hosting platform) to a composition they save, only when they say yes at the moment of saving, so the public list can show roughly where compositions come from while saving stays anonymous by default.

## Requirements

### Requirement: The visitor's approximate place
The visitor's place SHALL be the city, region (state or province) and country the hosting platform derives from the visitor's IP address for the current request, and the point (latitude and longitude) it gives with them, read only on the server. The point SHALL be kept exactly as the platform gives it, not rounded, and only when it gives both numbers within range; it SHALL NOT be shown in this change. Any part the platform does not give SHALL be absent; with no part at all, the visitor has no place. The browser SHALL NOT be able to supply or alter a place: anything a request claims as a place SHALL be ignored. The IP address SHALL NOT be stored or shown. A place SHALL be shown in capitals as `NEAR ` followed by the parts present, in the order city, region, country, separated by `, ` (for example `NEAR OAKLAND, CA, US`, or `NEAR US` when only the country is known).

#### Scenario: Full place
- **WHEN** the platform gives city Oakland, region CA and country US
- **THEN** the place is shown as `NEAR OAKLAND, CA, US`

#### Scenario: Country only
- **WHEN** the platform gives only country US
- **THEN** the place is shown as `NEAR US`

#### Scenario: Encoded city
- **WHEN** the platform gives the city São Paulo in its encoded form
- **THEN** the place is shown as `NEAR SÃO PAULO, SP, BR`

#### Scenario: The point is kept as given
- **WHEN** the platform gives Bolinas, CA, US with latitude 37.90937 and longitude -122.68608, and the visitor saves with location
- **THEN** the composition is saved with exactly that point, and the row still shows only `NEAR BOLINAS, CA, US`

#### Scenario: A forged place is ignored
- **WHEN** a request to save claims a place of its own
- **THEN** that claimed place is not stored, and only the place the platform gives for the request can be

### Requirement: Asking on SAVE
Pressing SAVE SHALL open a dialog named `ADD LOCATION?` before anything is saved. While the visitor's place is being looked up, the dialog SHALL read `LOOKING UP…`, with its save buttons disabled. Then:
- with a place, it SHALL show that place and offer two buttons, `SAVE WITH LOCATION` and `SAVE WITHOUT LOCATION`, and say that the place and its map point will be public;
- with no place, or when the lookup fails, it SHALL read `NO LOCATION FOUND` and offer one button, `SAVE`, which saves without a place.

Either save button SHALL close the dialog and save as `saved-compositions` describes, with the place only for `SAVE WITH LOCATION`. CLOSE, Escape or a press outside the dialog SHALL close it and save nothing. The dialog SHALL ask on every SAVE. Looking up the place SHALL NOT contact the dmbk GraphQL API.

#### Scenario: Save with location
- **WHEN** a visitor whose place is OAKLAND, CA, US presses SAVE and then SAVE WITH LOCATION
- **THEN** the composition is saved with that place, and its row shows `NEAR OAKLAND, CA, US`

#### Scenario: Save without location
- **WHEN** a visitor presses SAVE and then SAVE WITHOUT LOCATION
- **THEN** the composition is saved with no place, and the data sent with the save asked for none

#### Scenario: Dismissed
- **WHEN** a visitor presses SAVE and then Escape
- **THEN** the dialog closes and nothing is saved

#### Scenario: No place known
- **WHEN** the platform gives no place for the visitor and they press SAVE
- **THEN** the dialog reads `NO LOCATION FOUND`, offers only SAVE, and SAVE saves with no place

### Requirement: Remembered answer
The visitor's last choice between `SAVE WITH LOCATION` and `SAVE WITHOUT LOCATION` SHALL be remembered in this browser and SHALL have keyboard focus when the dialog next offers both. With no remembered choice, `SAVE WITHOUT LOCATION` SHALL have focus. The remembered choice SHALL NOT attach a place without the dialog: it only decides which button has focus. The place itself SHALL NOT be stored in the browser.

#### Scenario: First time
- **WHEN** a visitor presses SAVE for the first time and the dialog offers both buttons
- **THEN** `SAVE WITHOUT LOCATION` has focus, and Enter saves with no place

#### Scenario: Remembered yes
- **WHEN** a visitor saved with location before and presses SAVE again
- **THEN** the dialog opens with `SAVE WITH LOCATION` focused, and nothing is saved until a button is pressed

### Requirement: No place without a yes
A composition SHALL be saved with a place only from `SAVE WITH LOCATION`. SHARE SHALL never attach a place and SHALL NOT open the dialog. The place saved SHALL be the one the platform gives for the save request itself. A composition already in the list SHALL keep the place it was first saved with (or none): saving identical units again, with or without a place, SHALL show the existing entry and SHALL NOT add, change or remove its place.

#### Scenario: SHARE
- **WHEN** a visitor who always saves with location activates SHARE on a new composition
- **THEN** the composition is saved with no place, and no dialog opens

#### Scenario: Same units, place added later
- **WHEN** a composition saved without a place is saved again unchanged with SAVE WITH LOCATION
- **THEN** the list still holds one entry for it, still with no place
