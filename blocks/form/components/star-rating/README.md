# Star Rating

A 5-star rating field that supports half-star values. Users click a star (left half or right half) to choose a rating from 0.5 to 5 in half-star increments, and a small "X out of 5" pill below the stars reflects the current value. Filled portions are gold/amber; empty portions are light gray, with half-filled stars rendered for fractional values.

Base type: `number-input` (decimal). View type: `star-rating`. The submitted value is a decimal number between 0.5 and 5.

## How to Use

Insert **Star Rating** from the component catalog (Custom Form Components group) and bind it to a number field in your form's data model. Set the field label (for example, "How would you rate our service?"). Because it extends `number-input`, it keeps the standard label, default value, required and numeric validation properties.

## Authoring Properties

Inherited from `number-input`:

| Property | Purpose |
|----------|---------|
| Name / Label | Field binding and visible label |
| Default Value | Initial rating (decimal, 0.5–5) |
| Required | Enforces a selection |
| Minimum / Maximum / numeric validation | Standard number-input validation |
| Help / tooltip / description | Standard help content |

The maximum number of stars is fixed at 5 and the step is 0.5.

## Model Subscriptions

Subscribes to its own field model with `{ listenChanges: true }`:

- `register` — reads the model's initial `value` and renders the stars and indicator.
- `change` — on a `value` change (for example from a rule or prefill), re-renders the stars and the "X out of 5" indicator.

## Events Dispatched

None.

## Model Properties Set

- `value` — the selected rating as a decimal number (0.5–5). It is committed **immediately** when the user clicks a star half or changes the rating with the keyboard (Arrow/Home/End keys), by setting `model.value`. There is no per-keystroke behaviour; the hidden native number input is kept only so the field binds to the model. Change rules on this field therefore fire once per selection.

## Usage Notes

- Built on `number-input`; `fd:viewType` is `star-rating`.
- The native number input is visually hidden (accessible but off-screen) and driven by the star UI.
- Keyboard: the widget is focusable; Left/Down decrease and Right/Up increase the rating by half a star, Home sets 0.5 and End sets 5.
- Each star has two click zones (left half = `.5`, right half = whole) to support half-star selection.
