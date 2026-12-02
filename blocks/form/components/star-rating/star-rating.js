import { subscribe } from '../../rules/index.js';

const MAX_DEFAULT = 5;

/**
 * Clamp a number between min and max.
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Round a value to the nearest allowed step (0.5 when half is allowed, else 1).
 */
function roundToStep(value, allowHalf) {
  const step = allowHalf ? 0.5 : 1;
  return Math.round(value / step) * step;
}

/**
 * Build the star-rating widget markup inside the field wrapper.
 * @param {HTMLElement} fieldDiv the field wrapper.
 * @param {number} max the number of stars.
 * @returns {{ widget: HTMLElement, stars: HTMLElement[], badge: HTMLElement }}
 */
function buildWidget(fieldDiv, max) {
  const widget = document.createElement('div');
  widget.className = 'star-rating-widget';

  const starsRow = document.createElement('div');
  starsRow.className = 'star-rating-stars';
  starsRow.setAttribute('role', 'slider');
  starsRow.setAttribute('tabindex', '0');
  starsRow.setAttribute('aria-valuemin', '0');
  starsRow.setAttribute('aria-valuemax', String(max));

  const stars = [];
  for (let i = 1; i <= max; i += 1) {
    const star = document.createElement('span');
    star.className = 'star-rating-star';
    star.dataset.index = String(i);
    // An empty (background) star plus a clipped gold overlay for partial fill.
    const fill = document.createElement('span');
    fill.className = 'star-rating-star-fill';
    star.appendChild(fill);
    starsRow.appendChild(star);
    stars.push(star);
  }

  const badge = document.createElement('span');
  badge.className = 'star-rating-badge';

  widget.appendChild(starsRow);
  widget.appendChild(badge);
  fieldDiv.appendChild(widget);

  return {
    widget, starsRow, stars, badge,
  };
}

/**
 * Format the value for display (e.g. 4 -> "4", 4.5 -> "4.5").
 */
function formatValue(value) {
  return String(value);
}

export default function decorate(fieldDiv, fieldJson, container, formId) {
  const props = fieldJson?.properties || {};
  const max = Number(props.numberOfStars) > 0 ? Number(props.numberOfStars) : MAX_DEFAULT;
  const allowHalf = props.allowHalf !== false;
  const showBadge = props.showValueBadge !== false;

  fieldDiv.classList.add('star-rating');

  const input = fieldDiv.querySelector('input');
  if (input) {
    // Keep the input in the DOM so the model/validation still work, but hide it.
    input.setAttribute('type', 'number');
    input.setAttribute('aria-hidden', 'true');
    input.tabIndex = -1;
    input.classList.add('star-rating-input');
  }

  const {
    starsRow, stars, badge,
  } = buildWidget(fieldDiv, max);
  if (!showBadge) {
    badge.remove();
  }

  let model = null;
  let currentValue = 0;

  const render = (value) => {
    const v = clamp(Number(value) || 0, 0, max);
    stars.forEach((star, idx) => {
      const fraction = clamp(v - idx, 0, 1); // idx is 0-based => star number idx+1
      const fill = star.querySelector('.star-rating-star-fill');
      fill.style.width = `${fraction * 100}%`;
    });
    starsRow.setAttribute('aria-valuenow', String(v));
    starsRow.setAttribute('aria-valuetext', `${formatValue(v)} out of ${max}`);
    if (showBadge) {
      badge.textContent = `${formatValue(v)} out of ${max}`;
    }
  };

  const commit = (value) => {
    const v = clamp(roundToStep(Number(value) || 0, allowHalf), 0, max);
    if (model && v !== currentValue) {
      currentValue = v;
      model.value = v;
    } else {
      // keep display in sync even when value is unchanged
      render(v);
    }
  };

  // Compute a rating from a pointer position over a star.
  const valueFromPointer = (star, clientX) => {
    const index = Number(star.dataset.index); // 1-based
    if (!allowHalf) {
      return index;
    }
    const rect = star.getBoundingClientRect();
    const isLeftHalf = (clientX - rect.left) < rect.width / 2;
    return isLeftHalf ? index - 0.5 : index;
  };

  stars.forEach((star) => {
    star.addEventListener('click', (e) => {
      commit(valueFromPointer(star, e.clientX));
    });
    star.addEventListener('mousemove', (e) => {
      // Preview on hover without committing.
      render(valueFromPointer(star, e.clientX));
    });
  });

  starsRow.addEventListener('mouseleave', () => {
    render(currentValue);
  });

  starsRow.addEventListener('keydown', (e) => {
    const step = allowHalf ? 0.5 : 1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commit(currentValue + step);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commit(currentValue - step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commit(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commit(max);
    }
  });

  subscribe(fieldDiv, formId, (_fieldDiv, fieldModel, eventType, payload) => {
    if (eventType === 'register') {
      model = fieldModel;
      const hasModelValue = fieldModel.value !== undefined
        && fieldModel.value !== null
        && fieldModel.value !== '';
      const initial = hasModelValue ? Number(fieldModel.value) : Number(props.default);
      currentValue = clamp(Number.isFinite(initial) ? initial : 0, 0, max);
      render(currentValue);
      // Seed the model with the authored default so it is submitted even when
      // the user never interacts with the widget.
      if (currentValue && Number(fieldModel.value) !== currentValue) {
        model.value = currentValue;
      }
    } else if (eventType === 'change') {
      payload?.changes?.forEach((change) => {
        if (change?.propertyName === 'value') {
          currentValue = clamp(Number(change.currentValue) || 0, 0, max);
          render(currentValue);
        }
      });
    }
  }, { listenChanges: true });

  return fieldDiv;
}
