import { subscribe } from '../../rules/index.js';

/**
 * Clamp a number between min and max.
 */
function clamp(num, min, max) {
  return Math.min(Math.max(num, min), max);
}

/**
 * Round a value to the nearest step.
 */
function roundToStep(value, step) {
  if (!step || step <= 0) return value;
  return Math.round(value / step) * step;
}

/**
 * @param {HTMLElement} fieldDiv - The field wrapper with the base number-input HTML.
 * @param {Object} fieldJson - The field's form JSON (authored properties in fieldJson.properties).
 * @param {HTMLElement} container - The parent element.
 * @param {string} formId - The form id.
 */
export default function decorate(fieldDiv, fieldJson, container, formId) {
  const props = fieldJson?.properties || {};
  const maxStars = Math.max(1, Math.round(Number(props.maxStars) || 5));
  const allowHalf = props.allowHalf !== false;
  const step = allowHalf ? 0.5 : 1;

  const input = fieldDiv.querySelector('input');
  let model = null;

  // Hide the native number input but keep it in the DOM for value binding.
  if (input) {
    input.classList.add('star-rating-input');
    input.setAttribute('tabindex', '-1');
    input.setAttribute('aria-hidden', 'true');
  }

  // Build the widget.
  const widget = document.createElement('div');
  widget.className = 'star-rating';

  const starsRow = document.createElement('div');
  starsRow.className = 'star-rating-stars';
  starsRow.setAttribute('role', 'slider');
  starsRow.setAttribute('tabindex', '0');
  starsRow.setAttribute('aria-valuemin', '0');
  starsRow.setAttribute('aria-valuemax', String(maxStars));

  const label = fieldDiv.querySelector('.field-label');
  if (label && label.id) {
    starsRow.setAttribute('aria-labelledby', label.id);
  } else if (fieldJson?.label?.value) {
    starsRow.setAttribute('aria-label', fieldJson.label.value);
  }

  const starEls = [];
  for (let i = 0; i < maxStars; i += 1) {
    const star = document.createElement('span');
    star.className = 'star-rating-star';
    star.dataset.index = String(i);
    // Empty glyph underneath, gold glyph on top clipped by width.
    star.innerHTML = '<span class="star-rating-star-empty">\u2605</span>'
      + '<span class="star-rating-star-fill">\u2605</span>';
    starsRow.appendChild(star);
    starEls.push(star);
  }

  const badge = document.createElement('span');
  badge.className = 'star-rating-badge';

  widget.appendChild(starsRow);
  widget.appendChild(badge);

  // Insert the widget after the label (or at the start of the wrapper).
  if (label && label.nextSibling) {
    fieldDiv.insertBefore(widget, label.nextSibling);
  } else {
    fieldDiv.insertBefore(widget, fieldDiv.firstChild);
  }

  let currentValue = 0;

  const render = (value) => {
    const val = clamp(Number(value) || 0, 0, maxStars);
    starEls.forEach((star, i) => {
      const fill = clamp(val - i, 0, 1);
      const fillEl = star.querySelector('.star-rating-star-fill');
      if (fillEl) fillEl.style.width = `${fill * 100}%`;
      star.classList.toggle('is-full', fill >= 1);
      star.classList.toggle('is-half', fill > 0 && fill < 1);
    });
    starsRow.setAttribute('aria-valuenow', String(val));
    starsRow.setAttribute('aria-valuetext', `${val} out of ${maxStars}`);
    badge.textContent = `${val} out of ${maxStars}`;
  };

  const setValue = (value) => {
    const next = clamp(roundToStep(Number(value) || 0, step), 0, maxStars);
    if (next === currentValue) {
      render(next);
      return;
    }
    currentValue = next;
    render(next);
    if (model) {
      model.value = next;
    } else if (input) {
      input.value = next;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const isInteractionBlocked = () => {
    if (model) return model.enabled === false || model.readOnly === true;
    return fieldJson?.enabled === false || fieldJson?.readOnly === true;
  };

  // Determine the rating for a pointer position within a star.
  const valueFromPointer = (star, clientX) => {
    const index = Number(star.dataset.index);
    if (!allowHalf) return index + 1;
    const rect = star.getBoundingClientRect();
    const isLeftHalf = clientX - rect.left < rect.width / 2;
    return index + (isLeftHalf ? 0.5 : 1);
  };

  starEls.forEach((star) => {
    star.addEventListener('click', (e) => {
      if (isInteractionBlocked()) return;
      setValue(valueFromPointer(star, e.clientX));
    });
  });

  starsRow.addEventListener('keydown', (e) => {
    if (isInteractionBlocked()) return;
    let handled = true;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        setValue(currentValue + step);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        setValue(currentValue - step);
        break;
      case 'Home':
        setValue(0);
        break;
      case 'End':
        setValue(maxStars);
        break;
      default:
        handled = false;
    }
    if (handled) e.preventDefault();
  });

  const applyState = () => {
    const disabled = isInteractionBlocked();
    widget.classList.toggle('is-disabled', !!disabled);
    starsRow.setAttribute('aria-disabled', disabled ? 'true' : 'false');
    starsRow.setAttribute('tabindex', disabled ? '-1' : '0');
  };

  subscribe(fieldDiv, formId, (_fieldDiv, fieldModel, eventType, payload) => {
    if (eventType === 'register') {
      model = fieldModel;
      let initial = props.default != null ? props.default : 0;
      if (model.value != null && model.value !== '') {
        initial = model.value;
      }
      currentValue = clamp(roundToStep(Number(initial) || 0, step), 0, maxStars);
      render(currentValue);
      applyState();
    } else if (eventType === 'change') {
      payload?.changes?.forEach((change) => {
        if (change?.propertyName === 'value') {
          const val = clamp(roundToStep(Number(change.currentValue) || 0, step), 0, maxStars);
          if (val !== currentValue) {
            currentValue = val;
            render(val);
          }
        } else if (['enabled', 'readOnly', 'valid'].includes(change?.propertyName)) {
          applyState();
        }
      });
    }
  }, { listenChanges: true });

  // Render an initial state before the model registers.
  render(clamp(roundToStep(Number(props.default) || 0, step), 0, maxStars));

  return fieldDiv;
}
