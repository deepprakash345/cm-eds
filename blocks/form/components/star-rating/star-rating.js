import { subscribe } from '../../rules/index.js';

const STAR_PATH = 'M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.3 '
  + '6.2 20.36l1.11-6.46-4.7-4.58 6.49-.94L12 2.5z';

/**
 * Build the SVG markup for a single star.
 * @param {string} cls - extra class for the svg element
 * @returns {string} svg markup
 */
function starSvg(cls) {
  return `<svg class="star-rating__icon ${cls}" viewBox="0 0 24 24" `
    + `aria-hidden="true" focusable="false"><path d="${STAR_PATH}"/></svg>`;
}

/**
 * Clamp a numeric rating to the allowed range and snap it to 0.5 steps.
 * @param {number} value - raw value
 * @param {number} min - minimum allowed
 * @param {number} max - maximum allowed
 * @returns {number} snapped value
 */
function snap(value, min, max) {
  if (Number.isNaN(value)) return min;
  const stepped = Math.round(value * 2) / 2;
  return Math.min(max, Math.max(min, stepped));
}

/**
 * Star rating custom component. Extends number-input and renders a row of
 * stars that support half-star display, a numeric caption, and click/keyboard
 * interaction. The committed value is a number from min to max in 0.5 steps.
 *
 * @param {HTMLElement} fieldDiv - The field wrapper with the base number-input HTML.
 * @param {Object} fieldJson - The field's form JSON.
 * @param {HTMLElement} container - The parent element.
 * @param {string} formId - The form id.
 * @returns {HTMLElement} the field wrapper
 */
export default function decorate(fieldDiv, fieldJson, container, formId) {
  const input = fieldDiv.querySelector('input');
  let model = null;
  let min = 0;
  let max = 5;
  let readOnly = false;
  let enabled = true;

  fieldDiv.classList.add('star-rating');

  // Visually hide the native input but keep it for value/accessibility.
  if (input) {
    input.classList.add('star-rating__input');
    input.setAttribute('aria-hidden', 'true');
    input.tabIndex = -1;
  }

  // Build the widget markup.
  const widget = document.createElement('div');
  widget.className = 'star-rating__widget';

  const stars = document.createElement('div');
  stars.className = 'star-rating__stars';
  stars.setAttribute('role', 'slider');
  stars.setAttribute('tabindex', '0');

  const caption = document.createElement('div');
  caption.className = 'star-rating__caption';

  widget.append(stars, caption);
  if (input) input.insertAdjacentElement('afterend', widget);
  else fieldDiv.append(widget);

  let starEls = [];

  const buildStars = () => {
    stars.textContent = '';
    starEls = [];
    const count = Math.max(1, Math.ceil(max));
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement('span');
      star.className = 'star-rating__star';
      star.dataset.index = String(i);
      star.innerHTML = `${starSvg('star-rating__icon--empty')}`
        + `<span class="star-rating__fill">${starSvg('star-rating__icon--full')}</span>`;
      stars.append(star);
      starEls.push(star);
    }
  };

  const render = (value) => {
    const val = snap(Number(value), min, max);
    starEls.forEach((star, i) => {
      const fill = star.querySelector('.star-rating__fill');
      const diff = val - i;
      let pct = 0;
      if (diff >= 1) pct = 100;
      else if (diff >= 0.5) pct = 50;
      else if (diff > 0) pct = Math.round(diff * 100);
      fill.style.width = `${pct}%`;
    });
    caption.textContent = `${val} out of ${max}`;
    stars.setAttribute('aria-valuenow', String(val));
    stars.setAttribute('aria-valuemin', String(min));
    stars.setAttribute('aria-valuemax', String(max));
    stars.setAttribute('aria-valuetext', `${val} out of ${max}`);
  };

  const commit = (value) => {
    const val = snap(value, min, max);
    if (!model || readOnly || !enabled) return;
    if (model.value === val) return;
    model.value = val;
  };

  const valueFromClick = (star, event) => {
    const index = Number(star.dataset.index);
    const rect = star.getBoundingClientRect();
    const isLeftHalf = (event.clientX - rect.left) < rect.width / 2;
    return index + (isLeftHalf ? 0.5 : 1);
  };

  const onStarClick = (event) => {
    const star = event.target.closest('.star-rating__star');
    if (!star) return;
    commit(valueFromClick(star, event));
  };

  const onKeyDown = (event) => {
    if (readOnly || !enabled) return;
    const current = snap(Number(model?.value ?? min), min, max);
    let next = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = current + 0.5;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = current - 0.5;
    else if (event.key === 'Home') next = min;
    else if (event.key === 'End') next = max;
    if (next !== null) {
      event.preventDefault();
      commit(next);
    }
  };

  const syncState = () => {
    fieldDiv.classList.toggle('star-rating--readonly', readOnly);
    fieldDiv.classList.toggle('star-rating--disabled', !enabled);
    stars.setAttribute('aria-disabled', String(!enabled));
    stars.setAttribute('aria-readonly', String(readOnly));
    stars.tabIndex = (!enabled || readOnly) ? -1 : 0;
  };

  subscribe(fieldDiv, formId, (_fieldDiv, fieldModel, eventType, payload) => {
    if (eventType === 'register') {
      model = fieldModel;
      min = Number.isFinite(Number(model.minimum)) ? Number(model.minimum) : 0;
      max = Number.isFinite(Number(model.maximum)) ? Number(model.maximum) : 5;
      readOnly = !!model.readOnly;
      enabled = model.enabled !== false;
      buildStars();
      syncState();
      render(model.value ?? min);
      stars.addEventListener('click', onStarClick);
      stars.addEventListener('keydown', onKeyDown);
    } else if (eventType === 'change') {
      payload?.changes?.forEach((change) => {
        if (change?.propertyName === 'value') {
          render(change.currentValue ?? min);
        } else if (change?.propertyName === 'enabled') {
          enabled = change.currentValue !== false;
          syncState();
        } else if (change?.propertyName === 'readOnly') {
          readOnly = !!change.currentValue;
          syncState();
        } else if (change?.propertyName === 'minimum' || change?.propertyName === 'maximum') {
          min = Number.isFinite(Number(model.minimum)) ? Number(model.minimum) : 0;
          max = Number.isFinite(Number(model.maximum)) ? Number(model.maximum) : 5;
          buildStars();
          render(model.value ?? min);
        }
      });
    }
  }, { listenChanges: true });

  return fieldDiv;
}
