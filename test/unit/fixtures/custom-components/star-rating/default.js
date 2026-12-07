import assert from 'assert';

export const fieldDef = {
  id: 'star-rating-test-form',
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

export const extraChecks = [
  (form) => {
    const wrapper = form.querySelector('[data-id="serviceRating"]');
    assert.ok(wrapper, 'Rating wrapper must exist');
    assert.equal(wrapper.dataset.componentStatus, 'loaded');

    const widget = wrapper.querySelector('.star-rating');
    assert.ok(widget, 'Star widget must exist');
    assert.equal(widget.getAttribute('role'), 'slider');
    assert.equal(widget.getAttribute('aria-valuemax'), '5');
    assert.equal(widget.querySelectorAll('.star-rating-star').length, 5);

    const caption = wrapper.querySelector('.star-rating-caption');
    assert.ok(caption, 'Caption must exist');
    assert.equal(caption.textContent, '0 out of 5');

    const input = wrapper.querySelector('input');
    assert.ok(input, 'Underlying number input must exist');
    assert.equal(input.type, 'hidden', 'Native input must be hidden');
  },
];
