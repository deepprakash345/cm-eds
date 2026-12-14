# Star Rating

A custom Adaptive Forms (Edge Delivery Services) component that renders a row of
star icons for capturing a service rating. It is a custom view over the OOTB
**Number Input** field, so it binds and submits as a number.

## How to Use

Insert the **Star Rating** component into a form. Clicking (or tapping) a star
sets the field value to that star's integer (1–the maximum). The control is
keyboard accessible and shows a hover preview. Below the stars a badge displays
the current value as `<value> out of <max>` (e.g. `4.5 out of 5`).

When a value is set programmatically or prefilled, fractional values render as
partially filled stars — a value of `4.5` shows four full stars and one
half-filled star.

## Authoring Properties

| Property | Name | Type | Default | Description |
|----------|------|------|---------|-------------|
| Name | `name` | string | — | Field name used for binding/submission (inherited) |
| Label | `label` | string | How would you rate our service? | Field label (inherited) |
| Required | `required` | boolean | false | Whether a rating must be provided (inherited, Validation tab) |
| Maximum stars | `maxStars` | number | 5 | Number of stars rendered |
| Default Value | `default` | number | — | Optional initial rating (halves allowed for display) |

## Model Subscriptions

Subscribes with `subscribe(fieldDiv, formId, cb, { listenChanges: true })`:

- `register` — reads the initial model value (including fractional prefills) and paints the stars.
- `change` → `value` — repaints the stars and badge when the value changes externally (rules, prefill, programmatic set), guarded against redundant repaints.

## Model Properties Set

- `model.value` — a number between 1 and the maximum number of stars.
- **Commit timing:** committed immediately when the user selects a rating by click/tap or keyboard (not on blur). The field's change rules therefore fire once per selection.

## Accessibility / Keyboard

The star row exposes `role="slider"` with `aria-valuemin`, `aria-valuemax`,
`aria-valuenow`, `aria-valuetext` and `aria-label`, and is focusable
(`tabindex="0"`). The hidden native number input is removed from the tab order.

- `ArrowRight` / `ArrowUp` — increase rating by 1
- `ArrowLeft` / `ArrowDown` — decrease rating by 1
- `Home` — set to 1
- `End` — set to the maximum

## Usage Notes

- Base type: `number-input` (`core/fd/components/form/numberinput/v1/numberinput`).
- `fd:viewType`: `star-rating`.
- Filled stars are gold (`#e6b54a`); empty stars are light grey (`#d7d7d7`).
- Clicking/keyboard commits integers; fractional values are supported for display only.
