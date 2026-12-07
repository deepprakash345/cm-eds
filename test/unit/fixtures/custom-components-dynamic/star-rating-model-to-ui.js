import assert from 'assert';
import { getCustomComponents, setCustomComponents } from '../../../../blocks/form/mappings.js';

let previous;

export const sample = {
  id: 'star-rating-model-form',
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

export function op() {
  const field = window.myForm.getElement('serviceRating');
  assert.ok(field, 'Model must be available');
  field.value = 3.5;
}

export function expect(block) {
  assert.equal(
    block.querySelector('.star-rating-caption').textContent,
    '3.5 out of 5',
    'Caption updates when the model value changes',
  );
  assert.equal(
    block.querySelectorAll('.star-rating-star-full').length,
    3,
    'Three full stars for 3.5',
  );
  assert.equal(
    block.querySelectorAll('.star-rating-star-half').length,
    1,
    'One half star for 3.5',
  );
}

export function after() {
  setCustomComponents(previous);
}
