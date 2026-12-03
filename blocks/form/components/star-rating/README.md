# Star Rating

A star-rating form field: five (configurable) clickable stars that capture a decimal rating from 0 to the maximum. Supports **half-star** display and selection (e.g. `4.5`) and shows a `"<value> out of <max>"` badge below the stars. Built on `number-input`, so it submits a plain number.

## How to Use

Add the **Star Rating** component to a form in the Universal Editor and configure it from the properties dialog.

## Authoring Properties

| Property | Tab | Type | Default | Purpose |
|----------|-----|------|---------|---------|
| Name | Basic | text | — | Field name used for binding/submission (required) |
| Title | Basic | text | — | Label shown above the stars (e.g. "How would you rate our service?") |
| Default Value | Basic | number | 0 | Initial rating; half steps such as `4.5` are supported |
| Maximum number of stars | Basic | number | 5 | How many stars render (1–10) |
| Required / messages | Validation | — | — | Standard number-field validation |

## Model Subscriptions

Subscribes to its own field model with `subscribe(..., { listenChanges: true })`:
- `register` — stores the model and paints the initial value (model value, else authored default).
- `change` → `value` — repaints the stars/badge when the value changes externally (e.g. a rule or prefill).

## Model Properties Set

Writes `model.value` (a number) **immediately on interaction** — on a star click and on each keyboard step. The value is committed as soon as the user makes a selection, not on blur. The write is guarded (`model.value !== next`) to avoid feedback loops. The hidden native number input keeps the field bound for submission.

## Usage Notes

- Base type: `number-input` (`core/fd/components/form/numberinput/v1/numberinput`); `fd:viewType: star-rating`.
- Half-star interaction: clicking the left half of a star selects `x.5`, the right half selects `x.0`.
- Accessibility: the widget is a keyboard-operable `role="slider"` (`aria-valuemin`/`max`/`now`/`valuetext`, labelled by the field label). Arrow keys adjust by 0.5, Home = 0, End = max. The native input is visually hidden and removed from the tab order.
- Fill colour is gold/amber (`#e0a72e`); empty stars use a light outline (`#d8d8d8`).
