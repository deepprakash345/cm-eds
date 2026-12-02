# Star Rating

An interactive 5-star service-rating widget for Adaptive Forms on Edge Delivery Services. It renders a horizontal row of gold (`#E8B84B`) stars on a light background, supports **half-star display** of any value (e.g. `4.5` shows four full stars and one half-filled star), and shows a pill badge with the current value as `<value> out of <max>`. The submitted value is a number between `0` and the configured maximum.

## How to Use

Add the **Star Rating** component to a form in the Universal Editor and set its label (e.g. *How would you rate our service?*). It extends the OOTB `number-input` field, so its value participates in the form model, validation, and submission like any number field.

## Authoring Properties

| Property | Widget | Type | Description |
|----------|--------|------|-------------|
| `default` | Number | number | Initial rating shown on load. Supports half values (e.g. `4.5`). |
| `numberOfStars` | Number | number | Number of stars to display. Defaults to `5`. |
| `allowHalf` | Toggle | boolean | When on, clicking the left half of a star selects a half value (e.g. `4.5`); when off, only whole-star values can be selected. Half values are **always displayed** regardless of this setting. Defaults to on. |
| `showValueBadge` | Toggle | boolean | Show the `<value> out of <max>` pill below the stars. Defaults to on. |
| Validation | — | — | Inherits the standard number validation fields, including `minimum`/`maximum`. Set `minimum: 0` and `maximum: 5` to bound the rating. |

## Model Subscriptions

Subscribes to its own field model with `subscribe(fieldDiv, formId, cb, { listenChanges: true })` and reacts to `value` changes to re-render the star fills and the badge.

## Model Properties Set

Writes `model.value` (a number) immediately when the user clicks a star or uses the keyboard — the value is committed **as soon as a selection is made**, not on blur. The handler compares against the current value before assigning to avoid feedback loops. The hidden underlying numeric input keeps the field wired to the form model and validation.

## Usage Notes

- **Base type:** `number-input` (`core/fd/components/form/numberinput/v1/numberinput`).
- **`fd:viewType`:** `star-rating`.
- **Accessibility:** the star row is a `role="slider"` element, focusable, with `aria-valuemin`/`aria-valuemax`/`aria-valuenow`/`aria-valuetext`. Arrow keys adjust the value (by `0.5` when half is allowed, else `1`); `Home`/`End` set the minimum/maximum.
- **Submitted value:** a number (e.g. `4.5`).
