import assert from 'assert';
import { fieldDef as baseForm } from '../custom-components/star-rating/default.js';
import { getCustomComponents, setCustomComponents } from '../../../../blocks/form/mappings.js';

let previous;

// Start at a round value so a single ArrowRight step (0.5) is easy to assert.
export const sample = structuredClone(baseForm);
sample.items[0].default = 3;

export function before() {
  previous = getCustomComponents();
  window.hlx = { ...window.hlx, codeBasePath: '../..' };
  setCustomComponents(['star-rating']);
}

export function op(block) {
  const slider = block.querySelector('.star-rating-stars');
  assert.ok(slider, 'Slider element must exist');
  slider.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
}

export function expect(block) {
  const field = window.myForm.getElement('rating');
  assert.strictEqual(field.value, 3.5, 'ArrowRight advances by a half step');
  assert.equal(block.querySelectorAll('.star-rating-star.is-full').length, 3);
  assert.equal(block.querySelectorAll('.star-rating-star.is-half').length, 1);
  assert.equal(block.querySelector('.star-rating-badge').textContent, '3.5 out of 5');
}

export function after() {
  setCustomComponents(previous);
}
