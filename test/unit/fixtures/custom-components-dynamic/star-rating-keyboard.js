import assert from 'assert';
import { getCustomComponents, setCustomComponents } from '../../../../blocks/form/mappings.js';

let previous;

export const sample = {
  id: 'star-rating-keyboard-form',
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
  const widget = block.querySelector('.star-rating');
  assert.ok(widget, 'Widget must exist');
  // From 0, one ArrowRight increments by the half step.
  widget.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
}

export function expect(block) {
  const field = window.myForm.getElement('serviceRating');
  assert.ok(field, 'Model must be available');
  assert.strictEqual(field.value, 0.5, 'ArrowRight commits a half-step increment');
  assert.equal(
    block.querySelector('.star-rating-caption').textContent,
    '0.5 out of 5',
    'Caption shows the half value',
  );
  assert.equal(
    block.querySelectorAll('.star-rating-star-half').length,
    1,
    'One half star shown',
  );
}

export function after() {
  setCustomComponents(previous);
}
