import { subscribe } from '../../rules/index.js';

const DEFAULT_API = 'https://simple-mock-api.crispr-esr.workers.dev/securbank/creditcards.json';
const DEFAULT_CATEGORY = 'business';

function resolveImage(image) {
  if (!image || typeof image !== 'string') return null;
  // Use the image path exactly as returned by the API (relative paths stay
  // relative and resolve against the current site).
  return image.trim() || null;
}

function buildApiUrl(apiUrl, category) {
  const url = new URL(apiUrl, window.location.href);
  if (category) url.searchParams.set('category', category);
  return url.href;
}

function isValidCard(card) {
  return card && typeof card === 'object' && typeof card.title === 'string' && card.title.trim();
}

function sameCard(a, b) {
  if (!a || !b) return false;
  const x = typeof a === 'string' ? a : JSON.stringify(a);
  const y = typeof b === 'string' ? b : JSON.stringify(b);
  return x === y;
}

function createTile(card, index) {
  const tile = document.createElement('div');
  tile.className = 'card-selector-tile';
  tile.setAttribute('role', 'radio');
  tile.setAttribute('aria-checked', 'false');
  tile.tabIndex = index === 0 ? 0 : -1;
  tile.dataset.index = index;

  const header = document.createElement('div');
  header.className = 'card-selector-header';
  const text = document.createElement('div');
  const title = document.createElement('h3');
  title.className = 'card-selector-title';
  title.textContent = card.title;
  text.append(title);
  if (card.desc) {
    const desc = document.createElement('p');
    desc.className = 'card-selector-desc';
    desc.textContent = card.desc;
    text.append(desc);
  }
  const indicator = document.createElement('span');
  indicator.className = 'card-selector-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  header.append(text, indicator);
  tile.append(header);

  const src = resolveImage(card.image);
  if (src) {
    const img = document.createElement('img');
    img.className = 'card-selector-image';
    img.src = src;
    img.alt = `${card.title} card`;
    img.loading = 'lazy';
    tile.append(img);
  }

  if (Array.isArray(card.features) && card.features.length) {
    const ul = document.createElement('ul');
    ul.className = 'card-selector-features';
    card.features.forEach((feature) => {
      const li = document.createElement('li');
      li.textContent = feature;
      ul.append(li);
    });
    tile.append(ul);
  }
  tile.setAttribute('aria-label', card.title);
  return tile;
}

/**
 * Card Selector: renders API-driven rich, single-select card tiles.
 * The field value is the complete selected card record.
 * @param {HTMLElement} fieldDiv
 * @param {Object} fieldJson
 * @param {HTMLElement} container
 * @param {string} formId
 */
export default function decorate(fieldDiv, fieldJson, container, formId) {
  const props = fieldJson?.properties || {};
  const apiUrl = props.cardsApiUrl || DEFAULT_API;
  const pageCategory = new URLSearchParams(window.location.search).get('category');
  const category = pageCategory || props.defaultCategory || DEFAULT_CATEGORY;

  fieldDiv.classList.add('card-selector');
  const input = fieldDiv.querySelector('input');
  if (input) {
    input.classList.add('card-selector-input');
    input.setAttribute('tabindex', '-1');
    input.setAttribute('aria-hidden', 'true');
    input.readOnly = false;
  }

  const grid = document.createElement('div');
  grid.className = 'card-selector-grid';
  grid.setAttribute('role', 'radiogroup');
  const labelEl = fieldDiv.querySelector('label');
  if (labelEl) {
    labelEl.id = labelEl.id || `${fieldDiv.dataset.id}-label`;
    grid.setAttribute('aria-labelledby', labelEl.id);
  }
  const status = document.createElement('div');
  status.className = 'card-selector-status';
  status.setAttribute('role', 'status');
  if (input) input.after(grid, status);
  else fieldDiv.append(grid, status);

  let model = null;
  let cards = [];

  const syncSelection = (value) => {
    const tiles = [...grid.querySelectorAll('.card-selector-tile')];
    let selectedIdx = -1;
    tiles.forEach((tile, i) => {
      const selected = value != null && value !== '' && sameCard(cards[i], value);
      if (selected) selectedIdx = i;
      tile.classList.toggle('selected', selected);
      tile.setAttribute('aria-checked', String(selected));
    });
    tiles.forEach((tile, i) => {
      tile.tabIndex = (selectedIdx === -1 ? i === 0 : i === selectedIdx) ? 0 : -1;
    });
    if (input) input.value = selectedIdx >= 0 ? cards[selectedIdx].title : '';
  };

  const select = (index) => {
    const card = cards[index];
    if (!card) return;
    const record = JSON.parse(JSON.stringify(card));
    if (input) input.value = record.title;
    if (model) {
      const next = model.type === 'object' ? record : JSON.stringify(record);
      if (!sameCard(model.value, next)) model.value = next;
    }
    syncSelection(record);
  };

  grid.addEventListener('click', (e) => {
    const tile = e.target.closest('.card-selector-tile');
    if (tile) select(+tile.dataset.index);
  });
  grid.addEventListener('keydown', (e) => {
    const tile = e.target.closest('.card-selector-tile');
    if (!tile) return;
    const i = +tile.dataset.index;
    let next = null;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      select(i);
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % cards.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + cards.length) % cards.length;
    if (next !== null) {
      e.preventDefault();
      select(next);
      grid.querySelector(`[data-index="${next}"]`)?.focus();
    }
  });

  const showError = (message) => {
    grid.replaceChildren();
    status.replaceChildren();
    status.classList.add('error');
    const p = document.createElement('p');
    p.textContent = message;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'card-selector-retry';
    retry.textContent = 'Retry';
    // eslint-disable-next-line no-use-before-define
    retry.addEventListener('click', () => load());
    status.append(p, retry);
  };

  const load = async () => {
    status.classList.remove('error');
    status.textContent = 'Loading cards…';
    grid.replaceChildren();
    cards = [];
    try {
      const resp = await fetch(buildApiUrl(apiUrl, category));
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      const data = Array.isArray(json?.data) ? json.data.filter(isValidCard) : [];
      if (!data.length) throw new Error('no cards');
      cards = data;
      grid.replaceChildren(...cards.map((c, i) => createTile(c, i)));
      status.textContent = '';
      syncSelection(model?.value);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('card-selector: failed to load cards', err);
      showError('Credit cards are unavailable right now. Please try again.');
    }
  };

  subscribe(fieldDiv, formId, (_div, fieldModel, eventType, payload) => {
    if (eventType === 'register') {
      model = fieldModel;
      if (model && model.type !== 'object') {
        // eslint-disable-next-line no-console
        console.warn('card-selector: field type is not "object"; storing the card as a JSON string');
      }
      syncSelection(model?.value);
    } else if (eventType === 'change') {
      payload?.changes?.forEach((change) => {
        if (change?.propertyName === 'value') syncSelection(change.currentValue);
      });
    }
  }, { listenChanges: true });

  load();
  return fieldDiv;
}
