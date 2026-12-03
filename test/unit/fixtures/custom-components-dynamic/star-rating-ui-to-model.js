import assert from 'assert';
import { fieldDef as baseForm } from '../custom-components/star-rating/default.js';
import { getCustomComponents, setCustomComponents } from '../../../../blocks/form/mappings.js';

let previous;

export const sample = structuredClone(baseForm);

export function before() {
  previous = getCustomComponents();
  window.hlx = { ...window.hlx, codeBasePath: '../..' };
  setCustomComponents(['star-rating']);
}

export function op(block) {
  // Click the third star (index 2). JSDOM getBoundingClientRect is zero-sized,
  // so the pointer resolves to the right half -> whole-star value (index + 1 = 3).
  const stars = block.querySelectorAll('.star-rating-star');
  assert.equal(stars.length, 5, 'Five stars must be present');
  stars[2].click();
}

export function expect(block) {
  const field = window.myForm.getElement('rating');
  assert.ok(field, 'Model must be available');
  assert.strictEqual(field.value, 3);
  assert.strictEqual(typeof field.value, 'number');

  assert.strictEqual(Number(block.querySelector('#rating').value), 3);

  assert.equal(block.querySelectorAll('.star-rating-star.is-full').length, 3);
  assert.equal(block.querySelectorAll('.star-rating-star.is-half').length, 0);
  assert.equal(block.querySelector('.star-rating-badge').textContent, '3 out of 5');
}

export function after() {
  setCustomComponents(previous);
}
