import { subscribe } from '../../rules/index.js';

const MAX_STARS = 5;
const STEP = 0.5;

/**
 * Format a numeric rating for the "X out of 5" indicator.
 * @param {number} value
 * @returns {string}
 */
function formatIndicator(value) {
  const rating = Number.isFinite(value) ? value : 0;
  // Show at most one decimal place, without a trailing ".0".
  const text = Number.isInteger(rating) ? String(rating) : rating.toFixed(1);
  return `${text} out of ${MAX_STARS}`;
}

/**
 * Normalise an arbitrary value to a valid rating in [0, 5] on 0.5 steps.
 * @param {*} raw
 * @returns {number}
 */
function normalize(raw) {
  const num = typeof raw === 'number' ? raw : parseFloat(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const clamped = Math.min(MAX_STARS, num);
  return Math.round(clamped / STEP) * STEP;
}

/**
 * Star rating field.
 * Base type: number-input (decimal). View type: star-rating.
 *
 * @param {HTMLElement} fieldDiv - The number-input field wrapper.
 * @param {Object} fieldJson - The field's form JSON.
 * @param {HTMLElement} container - The parent element.
 * @param {string} formId - The form id.
 */
export default function decorate(fieldDiv, fieldJson, container, formId) {
  const input = fieldDiv.querySelector('input');
  if (!input) return fieldDiv;

  fieldDiv.classList.add('star-rating');

  // The native number input stays in the DOM (so the model binding keeps
  // working) but is visually hidden; the stars drive its value.
  input.classList.add('star-rating-input');
  input.setAttribute('tabindex', '-1');
  input.setAttribute('aria-hidden', 'true');

  const labelText = fieldDiv.querySelector('.field-label')?.textContent?.trim() || 'Rating';

  const widget = document.createElement('div');
  widget.className = 'star-rating-widget';
  widget.setAttribute('role', 'slider');
  widget.setAttribute('aria-label', labelText);
  widget.setAttribute('aria-valuemin', '0');
  widget.setAttribute('aria-valuemax', String(MAX_STARS));

  const starsRow = document.createElement('div');
  starsRow.className = 'star-rating-stars';

  const fills = [];
  for (let i = 0; i < MAX_STARS; i += 1) {
    const star = document.createElement('span');
    star.className = 'star-rating-star';

    const empty = document.createElement('span');
    empty.className = 'star-rating-star-empty';
    empty.textContent = '★';
    empty.setAttribute('aria-hidden', 'true');

    const fill = document.createElement('span');
    fill.className = 'star-rating-star-fill';
    fill.textContent = '★';
    fill.setAttribute('aria-hidden', 'true');
    fills.push(fill);

    const halfBtn = document.createElement('button');
    halfBtn.type = 'button';
    halfBtn.className = 'star-rating-hit star-rating-hit-half';
    halfBtn.dataset.value = String(i + 0.5);
    halfBtn.setAttribute('aria-label', formatIndicator(i + 0.5));

    const fullBtn = document.createElement('button');
    fullBtn.type = 'button';
    fullBtn.className = 'star-rating-hit star-rating-hit-full';
    fullBtn.dataset.value = String(i + 1);
    fullBtn.setAttribute('aria-label', formatIndicator(i + 1));

    star.append(empty, fill, halfBtn, fullBtn);
    starsRow.append(star);
  }

  const indicator = document.createElement('span');
  indicator.className = 'star-rating-indicator';

  widget.append(starsRow, indicator);
  fieldDiv.insertBefore(widget, input.nextSibling);

  let model = null;
  let currentValue = normalize(input.value);

  const render = (value) => {
    const rating = normalize(value);
    fills.forEach((fill, i) => {
      const fraction = Math.min(1, Math.max(0, rating - i));
      fill.style.width = `${fraction * 100}%`;
    });
    indicator.textContent = formatIndicator(rating);
    widget.setAttribute('aria-valuenow', String(rating));
    widget.setAttribute('aria-valuetext', formatIndicator(rating));
  };

  const commit = (value) => {
    const rating = normalize(value);
    if (rating === currentValue) return;
    currentValue = rating;
    if (model) {
      model.value = rating;
    } else {
      input.value = rating;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    render(rating);
  };

  widget.querySelectorAll('.star-rating-hit').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      commit(parseFloat(btn.dataset.value));
    });
  });

  // Keyboard support: arrows adjust by half a star.
  widget.setAttribute('tabindex', '0');
  widget.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commit(Math.min(MAX_STARS, currentValue + STEP));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commit(Math.max(STEP, currentValue - STEP));
    } else if (e.key === 'Home') {
      e.preventDefault();
      commit(STEP);
    } else if (e.key === 'End') {
      e.preventDefault();
      commit(MAX_STARS);
    }
  });

  subscribe(fieldDiv, formId, (_fieldDiv, fieldModel, eventType, payload) => {
    if (eventType === 'register') {
      model = fieldModel;
      currentValue = normalize(fieldModel.value);
      render(currentValue);
    } else if (eventType === 'change') {
      payload?.changes?.forEach((change) => {
        if (change?.propertyName === 'value') {
          const next = normalize(change.currentValue);
          if (next !== currentValue) {
            currentValue = next;
            render(next);
          }
        }
      });
    }
  }, { listenChanges: true });

  render(currentValue);

  return fieldDiv;
}
