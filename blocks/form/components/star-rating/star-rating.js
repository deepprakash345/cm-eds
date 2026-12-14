import { subscribe } from '../../rules/index.js';

const STAR_PATH = 'M12 2.5l2.9 6.08 6.6.86-4.86 4.54 1.26 6.52L12 17.9l-5.9 3.1 1.26-6.52L2.5 9.94l6.6-.86L12 2.5z';

/**
 * Build the SVG markup for a single star with a given fill fraction (0..1).
 * A grey base star is overlaid by a gold star clipped to `fraction` of its width,
 * which lets the control show half (or any fractional) stars.
 * @param {number} fraction - how much of the star is filled (0..1)
 * @param {string} uid - unique id so multiple stars/instances don't collide
 * @returns {string} SVG markup
 */
function starSvg(fraction, uid) {
  const width = Math.max(0, Math.min(1, fraction)) * 24;
  return `
    <svg class="star-rating-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="clip-${uid}"><rect x="0" y="0" width="${width}" height="24" /></clipPath>
      </defs>
      <path class="star-rating-icon-base" d="${STAR_PATH}" />
      <path class="star-rating-icon-fill" d="${STAR_PATH}" clip-path="url(#clip-${uid})" />
    </svg>`;
}

/**
 * Format a numeric rating for the caption: whole numbers show no decimals,
 * fractional values show a single decimal (e.g. 4 -> "4", 4.5 -> "4.5").
 * @param {number} value
 * @returns {string}
 */
function formatValue(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '0';
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export default function decorate(fieldDiv, fieldJson, container, formId) {
  const maxStars = Math.max(1, parseInt(fieldJson?.properties?.maxStars, 10) || 5);
  const input = fieldDiv.querySelector('input');
  let model = null;
  let currentValue = 0;

  fieldDiv.classList.add('star-rating');

  // Keep the native number input in the DOM for binding/submission, but hide it.
  if (input) {
    input.classList.add('star-rating-input');
    input.setAttribute('tabindex', '-1');
    input.setAttribute('aria-hidden', 'true');
  }

  const labelEl = fieldDiv.querySelector('.field-label');
  const labelText = labelEl ? labelEl.textContent.trim() : 'Rating';

  // Star row — exposed as a slider for assistive technology and keyboard use.
  const stars = document.createElement('div');
  stars.className = 'star-rating-stars';
  stars.setAttribute('role', 'slider');
  stars.setAttribute('tabindex', '0');
  stars.setAttribute('aria-label', labelText);
  stars.setAttribute('aria-valuemin', '0');
  stars.setAttribute('aria-valuemax', String(maxStars));

  const buttons = [];
  for (let i = 1; i <= maxStars; i += 1) {
    const star = document.createElement('span');
    star.className = 'star-rating-star';
    star.dataset.value = String(i);
    star.innerHTML = starSvg(0, `${fieldJson?.id || 'sr'}-${i}`);
    stars.appendChild(star);
    buttons.push(star);
  }

  const badge = document.createElement('span');
  badge.className = 'star-rating-badge';

  // Insert the widget after the label (or at the start of the wrapper).
  if (labelEl && labelEl.nextSibling) {
    fieldDiv.insertBefore(stars, labelEl.nextSibling);
  } else {
    fieldDiv.insertBefore(stars, fieldDiv.firstChild);
  }
  fieldDiv.insertBefore(badge, stars.nextSibling);

  /**
   * Paint the stars to a given rating, supporting fractional fills.
   * @param {number} value
   */
  const paint = (value) => {
    buttons.forEach((star, idx) => {
      const fraction = Math.max(0, Math.min(1, value - idx));
      const uid = `${fieldJson?.id || 'sr'}-${idx + 1}`;
      star.innerHTML = starSvg(fraction, uid);
      star.classList.toggle('star-rating-star-filled', fraction > 0);
    });
  };

  const updateBadge = (value) => {
    badge.textContent = `${formatValue(value)} out of ${maxStars}`;
  };

  const render = (value) => {
    paint(value);
    updateBadge(value);
    stars.setAttribute('aria-valuenow', String(value));
    stars.setAttribute('aria-valuetext', `${formatValue(value)} out of ${maxStars}`);
  };

  // Commit an integer rating to the model (as soon as the user selects it).
  const commit = (value) => {
    const next = Math.max(1, Math.min(maxStars, value));
    if (next === currentValue) return;
    currentValue = next;
    if (model) {
      model.value = next;
    } else if (input) {
      input.value = next;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    render(next);
  };

  // Hover preview (full stars up to the hovered one), reverting on leave.
  buttons.forEach((star) => {
    const value = parseInt(star.dataset.value, 10);
    star.addEventListener('mouseenter', () => paint(value));
    star.addEventListener('click', () => commit(value));
  });
  stars.addEventListener('mouseleave', () => paint(currentValue));

  stars.addEventListener('keydown', (e) => {
    let handled = true;
    const base = currentValue || 0;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      commit(Math.floor(base) + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      commit(Math.ceil(base) - 1);
    } else if (e.key === 'Home') {
      commit(1);
    } else if (e.key === 'End') {
      commit(maxStars);
    } else {
      handled = false;
    }
    if (handled) e.preventDefault();
  });

  subscribe(fieldDiv, formId, (_fieldDiv, fieldModel, eventType, payload) => {
    if (eventType === 'register') {
      model = fieldModel;
      const initial = typeof model.value === 'number' ? model.value : parseFloat(model.value);
      currentValue = Number.isNaN(initial) ? 0 : initial;
      render(currentValue);
    } else if (eventType === 'change') {
      payload?.changes?.forEach((change) => {
        if (change?.propertyName === 'value') {
          const next = typeof change.currentValue === 'number'
            ? change.currentValue
            : parseFloat(change.currentValue);
          const resolved = Number.isNaN(next) ? 0 : next;
          if (resolved !== currentValue) {
            currentValue = resolved;
            render(resolved);
          }
        }
      });
    }
  }, { listenChanges: true });

  return fieldDiv;
}
