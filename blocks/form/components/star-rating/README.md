# Star Rating

A star-rating input built on the OOTB **number-input** field. It renders a row of
stars (five by default) for questions such as *"How would you rate our service?"*,
supports half-star display, shows a numeric caption like `4.5 out of 5`, and lets the
user click or use the keyboard to set the rating.

## How to Use

Insert the **Star Rating** component into a form in the Universal Editor and author it
like any number field. The number of stars equals the configured **maximum** (default 5),
and the value is captured in `0.5` increments between **minimum** (default 0) and
**maximum**.

Clicking the left half of a star selects a half value (e.g. `3.5`); clicking the right
half selects the whole value (e.g. `4`). With the stars focused, Arrow keys adjust the
value by `0.5`, and Home/End jump to the minimum/maximum.

## Authoring Properties

The component inherits the standard number-input authoring properties. The ones that
shape its behaviour:

| Property | Tab | Purpose |
|----------|-----|---------|
| Name | Basic | Field name in the submitted data |
| Title / Label | Basic | Visible label (e.g. "How would you rate our service?") |
| Default Value | Basic | Initial rating shown |
| Required | Validation | Marks the field mandatory |
| Lowest number (minimum) | Validation | Smallest selectable rating (default 0) |
| Highest number (maximum) | Validation | Largest rating / number of stars (default 5) |

## Model Subscriptions

Subscribes to its own field model via `subscribe(..., { listenChanges: true })` and
reacts to `value`, `enabled`, `readOnly`, `minimum` and `maximum` property changes.

## Model Properties Set

Writes `model.value` (a `number` in `0.5` steps) immediately when the user clicks a star
or presses an adjustment key — the value commits on each selection, not on blur. The
field's change rules therefore fire once per selection. The component never writes the
value while disabled or read-only, and guards against loops by comparing with the current
value before assigning.

## Usage Notes

- Base type: `number-input` (`core/fd/components/form/numberinput/v1/numberinput`).
- `fd:viewType`: `star-rating`.
- The native number input is kept in the DOM (visually hidden) so the value and
  submission continue to work; the stars are an enhanced view over it.
- Half-star display is produced by clipping a gold star overlay to the rated fraction.
