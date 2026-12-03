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

export function op() {
  // Drive the change from the model; the component must re-render.
  const field = window.myForm.getElement('rating');
  assert.ok(field, 'Model must be available');
  field.value = 2;
}

export function expect(block) {
  const field = window.myForm.getElement('rating');
  assert.strictEqual(field.value, 2);
  assert.equal(block.querySelectorAll('.star-rating-star.is-full').length, 2);
  assert.equal(block.querySelectorAll('.star-rating-star.is-half').length, 0);
  assert.equal(block.querySelector('.star-rating-badge').textContent, '2 out of 5');
}

export function after() {
  setCustomComponents(previous);
}
