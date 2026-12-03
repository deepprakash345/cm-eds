import assert from 'assert';
import { fieldDef as baseForm } from '../custom-components/star-rating/default.js';
import { getCustomComponents, setCustomComponents } from '../../../../blocks/form/mappings.js';

let previous;

export const sample = structuredClone(baseForm);
sample.items[0].enabled = false;

export function before() {
  previous = getCustomComponents();
  window.hlx = { ...window.hlx, codeBasePath: '../..' };
  setCustomComponents(['star-rating']);
}

export function op(block) {
  // Attempt to change the rating while disabled.
  const stars = block.querySelectorAll('.star-rating-star');
  stars[0].click();
  const slider = block.querySelector('.star-rating-stars');
  slider.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
}

export function expect(block) {
  const field = window.myForm.getElement('rating');
  // Value is unchanged from the default.
  assert.strictEqual(field.value, 4.5);
  assert.equal(block.querySelector('.star-rating-badge').textContent, '4.5 out of 5');
  // Disabled presentation is applied.
  assert.ok(block.querySelector('.star-rating.is-disabled'), 'Disabled class must be present');
  assert.equal(block.querySelector('.star-rating-stars').getAttribute('aria-disabled'), 'true');
}

export function after() {
  setCustomComponents(previous);
}
