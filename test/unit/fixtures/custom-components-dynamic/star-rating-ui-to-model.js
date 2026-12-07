import assert from 'assert';
import { getCustomComponents, setCustomComponents } from '../../../../blocks/form/mappings.js';

let previous;

export const sample = {
  id: 'star-rating-ui-form',
  items: [{
    id: 'serviceRating',
    name: 'serviceRating',
    fieldType: 'number-input',
    ':type': 'star-rating',
    type: 'number',
    visible: true,
    enabled: true,
    label: { value: 'How would you rate our service?', visible: true },
    properties: { maxStars: 5, allowHalf: true, showCaption: true },
  }],
};

export function before() {
  previous = getCustomComponents();
  window.hlx = { ...window.hlx, codeBasePath: '../..' };
  setCustomComponents(['star-rating']);
}

export function op(block) {
  const star = block.querySelector('.star-rating-star[data-index="4"]');
  assert.ok(star, 'Fourth star must exist');
  star.click();
}

export function expect(block) {
  const field = window.myForm.getElement('serviceRating');
  assert.ok(field, 'Model must be available');
  assert.strictEqual(field.value, 4, 'Model value must be the numeric rating');
  assert.strictEqual(typeof field.value, 'number', 'Model value must be a number');
  assert.equal(block.querySelector('#serviceRating').value, '4', 'Hidden input reflects value');
  assert.equal(
    block.querySelector('.star-rating-caption').textContent,
    '4 out of 5',
    'Caption reflects the rating',
  );
  const full = block.querySelectorAll('.star-rating-star-full').length;
  assert.equal(full, 4, 'Four stars shown as full');
}

export function after() {
  setCustomComponents(previous);
}
