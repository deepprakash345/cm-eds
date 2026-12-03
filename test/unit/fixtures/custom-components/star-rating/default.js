import assert from 'assert';

export const fieldDef = {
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

export const expectedDiffs = 0;

export const extraChecks = [
  (form) => {
    const wrapper = form.querySelector('[data-id="rating"]');
    assert.ok(wrapper, 'Rating wrapper must exist');
    assert.equal(wrapper.dataset.componentStatus, 'loaded');

    const widget = wrapper.querySelector('.star-rating');
    assert.ok(widget, 'Star rating widget must exist');

    const stars = wrapper.querySelectorAll('.star-rating-stars .star-rating-star');
    assert.equal(stars.length, 5, 'Must render 5 stars');

    const slider = wrapper.querySelector('.star-rating-stars');
    assert.equal(slider.getAttribute('role'), 'slider');
    assert.equal(slider.getAttribute('aria-valuemax'), '5');

    // The native input is present (for value binding) but visually hidden.
    const input = wrapper.querySelector('input.star-rating-input');
    assert.ok(input, 'Native number input must remain in the DOM');
    assert.equal(input.getAttribute('aria-hidden'), 'true');

    const badge = wrapper.querySelector('.star-rating-badge');
    assert.ok(badge, 'Badge must exist');
  },
];
