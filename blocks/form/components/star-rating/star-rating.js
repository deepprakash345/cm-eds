import { subscribe } from '../../rules/index.js';

const STAR_PATH = 'M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 '
  + '17.9l-5.8 3.05 1.1-6.46-4.69-4.58 6.49-.94L12 2.5z';

/**
 * Builds a single star button containing an outline (background) star and an
 * overlaid fill star whose visible width represents the per-star fill ratio.
 * @param {number} index - 1-based star position.
 * @returns {HTMLButtonElement}
 */
function createStar(index) {
  const star = document.createElement('button');
  star.type = 'button';
  star.className = 'star-rating-star';
  star.dataset.index = String(index);
  star.tabIndex = -1;
  star.setAttribute('aria-hidden', 'true');
  star.innerHTML = `
    <svg class="star-rating-icon star-rating-icon-bg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="${STAR_PATH}" />
    </svg>
    <span class="star-rating-fill">
      <svg class="star-rating-icon star-rating-icon-fill" viewBox="0 0 24 24" aria-hidden="true">
        <path d="${STAR_PATH}" />
      </svg>
    </span>`;
  return star;
}

/**
 * Clamps and rounds a rating to the configured step and bounds.
 */
function normalize(value, maxStars, step) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const rounded = Math.round(num / step) * step;
  return Math.max(0, Math.min(maxStars, Math.round(rounded * 100) / 100));
}

export default function decorate(fieldDiv, fieldJson, container, formId) {
  const props = fieldJson?.properties || {};
  const maxStars = Math.max(1, Math.round(Number(props.maxStars) || 5));
  const allowHalf = props.allowHalf !== false;
  const showCaption = props.showCaption !== false;
  const step = allowHalf ? 0.5 : 1;

  const input = fieldDiv.querySelector('input');
  if (input) {
    input.type = 'hidden';
    input.classList.add('star-rating-input');
  }

  let model = null;
  let currentValue = normalize(input ? input.value : 0, maxStars, step);

  const widget = document.createElement('div');
  widget.className = 'star-rating';
  widget.setAttribute('role', 'slider');
  widget.setAttribute('aria-valuemin', '0');
  widget.setAttribute('aria-valuemax', String(maxStars));
  widget.tabIndex = 0;

  const stars = [];
  for (let i = 1; i <= maxStars; i += 1) {
    const star = createStar(i);
    widget.appendChild(star);
    stars.push(star);
  }

  const caption = document.createElement('div');
  caption.className = 'star-rating-caption';
  if (!showCaption) caption.hidden = true;

  // Insert the widget (and caption) after the label, before the description.
  const description = fieldDiv.querySelector('.field-description');
  if (description) {
    fieldDiv.insertBefore(widget, description);
    if (showCaption) fieldDiv.insertBefore(caption, description);
  } else {
    fieldDiv.appendChild(widget);
    if (showCaption) fieldDiv.appendChild(caption);
  }

  /** Paints the stars to represent `value` (0..maxStars, in `step`). */
  const paint = (value) => {
    stars.forEach((star) => {
      const index = Number(star.dataset.index);
      const fill = star.querySelector('.star-rating-fill');
      let ratio = value - (index - 1);
      ratio = Math.max(0, Math.min(1, ratio));
      fill.style.width = `${ratio * 100}%`;
      star.classList.toggle('star-rating-star-full', ratio >= 1);
      star.classList.toggle('star-rating-star-half', ratio > 0 && ratio < 1);
    });
  };

  const updateCaption = (value) => {
    const display = Number.isInteger(value) ? String(value) : value.toFixed(1);
    caption.textContent = `${display} out of ${maxStars}`;
    widget.setAttribute('aria-valuenow', String(value));
    widget.setAttribute('aria-valuetext', `${display} out of ${maxStars}`);
  };

  const render = (value) => {
    paint(value);
    updateCaption(value);
  };

  /** Commits a new rating to the model (and hidden input) when it changed. */
  const commit = (value) => {
    const next = normalize(value, maxStars, step);
    if (next === currentValue) return;
    currentValue = next;
    if (model) {
      model.value = next;
    } else if (input) {
      input.value = String(next);
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    render(next);
  };

  const isInteractive = () => {
    if (input && (input.disabled || input.readOnly)) return false;
    if (model && (model.enabled === false || model.readOnly === true)) return false;
    return !widget.classList.contains('star-rating-disabled')
      && !widget.classList.contains('star-rating-readonly');
  };

  /** Maps a pointer position within a star to a rating value. */
  const valueFromPointer = (star, clientX) => {
    const index = Number(star.dataset.index);
    if (!allowHalf) return index;
    const rect = star.getBoundingClientRect();
    const isLeftHalf = rect.width > 0 && (clientX - rect.left) < rect.width / 2;
    return isLeftHalf ? index - 0.5 : index;
  };

  stars.forEach((star) => {
    star.addEventListener('mousemove', (event) => {
      if (!isInteractive()) return;
      render(valueFromPointer(star, event.clientX));
    });
    star.addEventListener('click', (event) => {
      if (!isInteractive()) return;
      commit(valueFromPointer(star, event.clientX));
    });
  });

  widget.addEventListener('mouseleave', () => render(currentValue));

  widget.addEventListener('keydown', (event) => {
    if (!isInteractive()) return;
    let handled = true;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        commit(currentValue + step);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        commit(currentValue - step);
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
    if (handled) event.preventDefault();
  });

  subscribe(fieldDiv, formId, (_fieldDiv, fieldModel, eventType, payload) => {
    if (eventType === 'register') {
      model = fieldModel;
      currentValue = normalize(fieldModel.value, maxStars, step);
      widget.classList.toggle('star-rating-disabled', fieldModel.enabled === false);
      widget.classList.toggle('star-rating-readonly', fieldModel.readOnly === true);
      widget.setAttribute('aria-disabled', String(fieldModel.enabled === false));
      render(currentValue);
    } else if (eventType === 'change') {
      payload?.changes?.forEach((change) => {
        if (change?.propertyName === 'value') {
          currentValue = normalize(change.currentValue, maxStars, step);
          render(currentValue);
        }
      });
      // Always resync enabled/read-only state from the model, since the initial
      // disabled/read-only state may be applied without a dedicated change entry.
      widget.classList.toggle('star-rating-disabled', fieldModel.enabled === false);
      widget.classList.toggle('star-rating-readonly', fieldModel.readOnly === true);
      widget.setAttribute('aria-disabled', String(fieldModel.enabled === false));
    }
  }, { listenChanges: true });

  render(currentValue);

  return fieldDiv;
}
