# Star Rating

An interactive horizontal star-rating field for Adaptive Forms on Edge Delivery Services. It renders a row of stars (5 by default), supports half-star display and selection, shows a `"<value> out of 5"` pill badge below the stars, and binds a numeric rating value into the form submission.

Built on the **number-input** base type, so the submitted value is the numeric rating.

## How to Use

Add the **Star Rating** component to a form in the editor. It appears under the *Custom Form Components* group. Configure it through the properties dialog.

## Authoring Properties

| Property | Widget | Type | Default | Purpose |
|----------|--------|------|---------|---------|
| Default Value | number | number | `4.5` | Initial rating shown on load (half-step increments allowed). |
| Number of stars | number | number | `5` | How many stars appear in the row. |
| Allow half-star ratings | boolean | boolean | `true` | Enables half-star (0.5) display and selection. |
| Minimum / Maximum / Step | (shared number validation) | number | `0` / `5` / `0.5` | Value range and increment. |

The component template ships with `default: 4.5`, `minimum: 0`, `maximum: 5`, `step: 0.5` and `maxStars: 5` so a freshly inserted field matches the "Service Experience Survey" design.

## Model Subscriptions

Subscribes to its own field model with `subscribe(..., { listenChanges: true })`:

- `register` — reads the initial value (model value, falling back to the authored `default`) and renders the stars and badge.
- `change` — reacts to `value` (re-render stars and badge) and to `enabled` / `readOnly` / `valid` (toggle the disabled/invalid presentation).

## Events Dispatched

None.

## Model Properties Set

- **`value`** — a `number` between `0` and the configured number of stars, in half-step increments when half ratings are allowed.
- **Commit timing:** the value is committed **immediately** when the user clicks a star or presses an arrow / Home / End key (as soon as the selection is made). `model.value` is set directly, so the field's change rules fire once per interaction. The component guards against loops by comparing the new value with the current value before assigning.

## Usage Notes

- **Base type:** `number-input` (`core/fd/components/form/numberinput/v1/numberinput`).
- **`fd:viewType`:** `star-rating`.
- **Interaction:** click the left half of a star for `x.5`, the right half for `x` (when half ratings are allowed); arrow keys change by one step; Home/End jump to 0 / max.
- **Accessibility:** the star row exposes `role="slider"` with `aria-valuemin`/`max`/`now`/`text` and is keyboard operable; the native input is visually hidden but retained for value binding.
