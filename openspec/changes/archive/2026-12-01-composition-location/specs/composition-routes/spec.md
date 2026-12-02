# Spec Delta

## MODIFIED Requirements

### Requirement: Title of a composition's page
The page at `/c/<id>` SHALL carry the composition's title (the one the API generated) as its document title, followed by ` · Chime`, and its share card SHALL show that title. When the composition was saved with a place (see `composition-location`), the share card SHALL show the place under the title, and the page's description SHALL include it; without a place, neither SHALL mention a location. The page SHALL NOT add an on-page heading.

#### Scenario: Document title
- **WHEN** a visitor opens the address of a composition titled `QUARTET IN D · FURIN`
- **THEN** the browser tab reads `QUARTET IN D · FURIN · Chime`

#### Scenario: Link preview
- **WHEN** the address is pasted into an app that shows link previews
- **THEN** the preview shows the composition's title

#### Scenario: Link preview with a place
- **WHEN** the address of a composition saved with the place OAKLAND, CA, US is pasted into an app that shows link previews
- **THEN** the preview's card shows `NEAR OAKLAND, CA, US` under the title, and its description includes it

#### Scenario: No place
- **WHEN** the address of a composition saved without a place is previewed
- **THEN** neither the card nor the description mentions a location
