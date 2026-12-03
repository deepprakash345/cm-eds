import { subscribe } from '../../rules/index.js';

const STEP = 0.5;

/**
 * Clamp a number into a range.
 */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Round a rating to the nearest half-star step.
 */
function roundToStep(value) {
  return Math.round(value / STEP) * STEP;
}

/**
 * Format a rating for display, dropping a trailing ".0".
 */
function formatValue(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/**
 * Build the star widget markup inside the given wrapper.
 * @param {HTMLElement} widget - container that holds the stars
 * @param {number} maxStars - number of stars to render
 * @returns {HTMLElement[]} the created star elements (1-based order)
 */
function buildStars(widget, maxStars) {
  widget.textContent = '';
  const stars = [];
  for (let i = 1; i <= maxStars; i += 1) {
    const star = document.createElement('span');
    star.className = 'star-rating-star';
    star.dataset.index = String(i);
    star.setAttribute('aria-hidden', 'true');
    // Two stacked glyphs: an empty outline and a clipped gold fill on top.
    const empty = document.createElement('span');
    empty.className = 'star-rating-glyph star-rating-glyph-empty';
    empty.textContent = '\u2605';
    const fill = document.createElement('span');
    fill.className = 'star-rating-glyph star-rating-glyph-fill';
    fill.textContent = '\u2605';
    star.append(empty, fill);
    widget.append(star);
    stars.push(star);
  }
  return stars;
}

/**
 * Paint the stars to reflect the current value (supports half stars).
 */
function paint(stars, value) {
  stars.forEach((star, idx) => {
    const fraction = clamp(value - idx, 0, 1); // idx is 0-based => star number idx+1
    const fill = star.querySelector('.star-rating-glyph-fill');
    fill.style.width = `${fraction * 100}%`;
  });
}

export default function decorate(fieldDiv, fieldJson, container, formId) {
  const props = fieldJson?.properties || {};
  const parsedMax = parseInt(props.maxStars, 10);
  const maxStars = Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : 5;

  const input = fieldDiv.querySelector('input');
  const labelEl = fieldDiv.querySelector('.field-label');
  fieldDiv.classList.add('star-rating');

  // Accessible, keyboard-operable slider that owns the interaction.
  const widget = document.createElement('div');
  widget.className = 'star-rating-widget';
  widget.setAttribute('role', 'slider');
  widget.setAttribute('tabindex', '0');
  widget.setAttribute('aria-valuemin', '0');
  widget.setAttribute('aria-valuemax', String(maxStars));
  if (labelEl?.id) {
    widget.setAttribute('aria-labelledby', labelEl.id);
  } else if (labelEl) {
    widget.setAttribute('aria-label', labelEl.textContent || 'Rating');
  }

  const badge = document.createElement('div');
  badge.className = 'star-rating-badge';
  badge.setAttribute('aria-hidden', 'true');

  const stars = buildStars(widget, maxStars);

  // Keep the native number input for value binding but hide it from view.
  if (input) {
    input.classList.add('star-rating-input');
    input.setAttribute('aria-hidden', 'true');
    input.tabIndex = -1;
  }

  // Insert widget + badge right after the label (before the description/help).
  const description = fieldDiv.querySelector('.field-description');
  if (description) {
    fieldDiv.insertBefore(widget, description);
    fieldDiv.insertBefore(badge, description);
  } else {
    fieldDiv.append(widget, badge);
  }

  let model = null;
  let current = 0;
  let interactive = true;

  const setInteractive = (value) => {
    interactive = value;
    if (value) {
      widget.setAttribute('tabindex', '0');
      widget.removeAttribute('aria-disabled');
      widget.classList.remove('star-rating-widget-disabled');
    } else {
      widget.setAttribute('tabindex', '-1');
      widget.setAttribute('aria-disabled', 'true');
      widget.classList.add('star-rating-widget-disabled');
    }
  };

  const render = (value) => {
    current = clamp(roundToStep(Number(value) || 0), 0, maxStars);
    paint(stars, current);
    widget.setAttribute('aria-valuenow', String(current));
    const text = `${formatValue(current)} out of ${maxStars}`;
    widget.setAttribute('aria-valuetext', text);
    badge.textContent = text;
  };

  const commit = (value) => {
    const next = clamp(roundToStep(value), 0, maxStars);
    render(next);
    if (model && model.value !== next) {
      model.value = next;
    } else if (!model && input && Number(input.value) !== next) {
      input.value = next;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  // Pointer interaction: left half of a star = x.5, right half = x.0.
  const valueFromPointer = (star, clientX) => {
    const index = Number(star.dataset.index); // 1-based
    const rect = star.getBoundingClientRect();
    const isLeftHalf = (clientX - rect.left) < rect.width / 2;
    return isLeftHalf ? index - 0.5 : index;
  };

  widget.addEventListener('click', (e) => {
    if (!interactive) return;
    const star = e.target.closest('.star-rating-star');
    if (!star) return;
    commit(valueFromPointer(star, e.clientX));
  });

  widget.addEventListener('keydown', (e) => {
    if (!interactive) return;
    let handled = true;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        commit(current + STEP);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        commit(current - STEP);
        break;
      case 'Home':
        commit(0);
        break;
      case 'End':
        commit(maxStars);
        break;
      default:
        handled = false;
    }
    if (handled) e.preventDefault();
  });

  subscribe(fieldDiv, formId, (_fieldDiv, fieldModel, eventType, payload) => {
    if (eventType === 'register') {
      model = fieldModel;
      setInteractive(fieldModel.enabled !== false && !fieldModel.readOnly);
      const initial = fieldModel.value ?? props.default ?? 0;
      render(initial);
    } else if (eventType === 'change') {
      payload?.changes?.forEach((change) => {
        if (change?.propertyName === 'value') {
          const next = clamp(roundToStep(Number(change.currentValue) || 0), 0, maxStars);
          if (next !== current) render(next);
        } else if (change?.propertyName === 'enabled' || change?.propertyName === 'readOnly') {
          setInteractive(
            (model?.enabled !== false) && !model?.readOnly,
          );
        }
      });
    }
  }, { listenChanges: true });

  render(props.default ?? 0);

  return fieldDiv;
}
