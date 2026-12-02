# Card Selector

Renders API-driven, rich, single-select card tiles (title, description, card image, feature list) and stores the complete selected card record as the field value.

## How to Use

Add **Card Selector** to a panel. On load it calls `GET <cardsApiUrl>?category=<category>`, where `category` comes from the page URL query parameter `category`, falling back to **Default category**.

The API must return `{ "data": [ { "title", "desc", "image", "features": [], "annual-fee", "card-limit" } ], "total": n }`. The `image` path is used exactly as returned (relative paths such as `./media_xxx.png` stay relative and resolve against the current site); a card without `image` is rendered without artwork.

## Authoring Properties

| Property | Name | Description |
|----------|------|-------------|
| Cards API URL | `cardsApiUrl` | Card catalogue endpoint. Defaults to the SecurBank mock API. |
| Default category | `defaultCategory` | Category when the page URL has none. Defaults to `business`. |
| Required | `required` | On by default; submission is blocked until a card is selected. |

## Model Subscriptions

- `value` changes: re-syncs the selected tile (so rules/prefill that set the value are reflected).

## Model Properties Set

- `value`: set when a tile is clicked or chosen with Enter/Space/arrow keys — a deep copy of the full card record (an object when the field `type` is `object`, which the template sets; otherwise a JSON string). Change rules fire once per selection. Re-selecting the same card does not fire.

## Usage Notes

- Base type: `text-input` (`core/fd/components/form/textinput/v1/textinput`), `fd:viewType`: `card-selector`.
- The native input is kept (visually hidden, required) so native form validation blocks submit until a card is chosen.
- Tiles use `role="radio"` inside a `role="radiogroup"`; whole tile is clickable; arrow keys move selection.
- On fetch failure or an empty list, a "cards unavailable" message with a **Retry** button is shown — no placeholder products.
- Two-column grid on desktop, one column at 767px and below.
