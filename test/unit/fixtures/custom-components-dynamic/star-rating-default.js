import assert from 'assert';
import { getCustomComponents, setCustomComponents } from '../../../../blocks/form/mappings.js';

let previous;

export const sample = {
  id: 'star-rating-test-form',
  action: '/adobe/forms/af/submit/star-rating-test-form',
  items: [{
    id: 'rating',
    name: 'rating',
    fieldType: 'number-input',
    ':type': 'star-rating',
    type: 'number',
    visible: true,
    enabled: true,
    default: 4.5,
    minimum: 0,
    maximum: 5,
    label: { value: 'How would you rate our service?', visible: true },
    properties: { maxStars: 5, allowHalf: true },
  }],
};

export function before() {
  previous = getCustomComponents();
  window.hlx = { ...window.hlx, codeBasePath: '../..' };
  setCustomComponents(['star-rating']);
}

export function expect(block) {
  // Model holds the numeric default.
  const field = window.myForm.getElement('rating');
  assert.ok(field, 'Model must be available');
  assert.strictEqual(field.value, 4.5);
  assert.strictEqual(typeof field.value, 'number');

  // Native input reflects the default.
  const input = block.querySelector('#rating');
  assert.ok(input, 'Native input must exist');
  assert.strictEqual(Number(input.value), 4.5);

  // Component display: 4 full stars, 1 half star, badge text.
  const stars = block.querySelectorAll('.star-rating-star');
  assert.equal(stars.length, 5);
  const full = block.querySelectorAll('.star-rating-star.is-full').length;
  const half = block.querySelectorAll('.star-rating-star.is-half').length;
  assert.equal(full, 4, 'Four full stars for 4.5');
  assert.equal(half, 1, 'One half star for 4.5');
  assert.equal(block.querySelector('.star-rating-badge').textContent, '4.5 out of 5');
}

export function after() {
  setCustomComponents(previous);
}
