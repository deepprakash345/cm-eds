# Star Rating

A clickable 5-star service-rating widget that submits a numeric rating. It extends the Adaptive Forms **Number Input** field, so the submitted value is a number (e.g. `4.5`) and all standard number validation applies.

## How to Use

Insert **Star Rating** from the *Custom Form Components* group in the form editor. By default the field label reads *"How would you rate our service?"* and renders five amber stars with a live `"<value> out of <max>"` caption below them.

- Click a star to set the rating. With half stars enabled, clicking the left half of a star sets a `.5` value.
- The widget is keyboard accessible: it is focusable and exposes a `slider` role. Arrow Right/Up increase, Arrow Left/Down decrease (by 0.5 when half stars are on, otherwise by 1), Home sets 0, End sets the maximum.

## Authoring Properties

| Property | Widget | Type | Default | Purpose |
|----------|--------|------|---------|---------|
| `maxStars` | Number | number | `5` | Number of stars displayed |
| `allowHalf` | Toggle | boolean | `true` | Allow ratings in 0.5 increments |
| `showCaption` | Toggle | boolean | `true` | Show the `"<value> out of <max>"` caption |

Standard Number Input properties (label, default value, required, minimum/maximum, step, help text) are also available.

## Model Subscriptions

Uses `subscribe(fieldDiv, formId, cb, { listenChanges: true })`:

- `register` — reads the initial model value and `enabled` / `readOnly` state, then paints the stars.
- `change` — reacts to `value` (repaints), `enabled` (toggles disabled) and `readOnly` (toggles read-only) changes.

## Model Properties Set

Sets `model.value` (a `number`) **immediately** when the user clicks a star or presses an arrow/Home/End key — not on blur. Each committed interaction produces one `value` change (skipped when the value is unchanged), so the field's change rules fire once per committed rating. The underlying native input is hidden and carries the same numeric value for submission.

## Usage Notes

- Base type: `number-input` (`core/fd/components/form/numberinput/v1/numberinput`).
- `fd:viewType`: `star-rating`.
- Empty stars render as a light outline fill; filled/half-filled portions render in amber (`#e8b64c`).
- The submitted payload value is the numeric rating (e.g. `4.5`).
