/* eslint-env mocha */
import assert from 'assert';
import { setTimeout as delay } from 'node:timers/promises';
import decorate from '../../blocks/form/form.js';
import { getCustomComponents, setCustomComponents } from '../../blocks/form/mappings.js';
import { createBlock } from './testUtils.js';

async function waitFor(predicate, message) {
  const deadline = Date.now() + 3000;
  while (!predicate()) {
    assert.ok(Date.now() < deadline, message);
    // eslint-disable-next-line no-await-in-loop
    await delay(10);
  }
}

describe('star-rating disabled state', () => {
  it('does not commit a rating while the field is disabled', async function testDisabled() {
    this.timeout(15000);
    const previousComponents = [...getCustomComponents()];
    const previousHlx = window.hlx;
    const previousModel = window.myForm;
    const block = createBlock({
      id: `star-rating-disabled-${Date.now()}`,
      items: [{
        id: 'serviceRating',
        name: 'serviceRating',
        fieldType: 'number-input',
        ':type': 'star-rating',
        type: 'number',
        visible: true,
        enabled: false,
        label: { value: 'How would you rate our service?', visible: true },
        properties: { maxStars: 5, allowHalf: true, showCaption: true },
      }],
    });

    try {
      window.hlx = { ...previousHlx, codeBasePath: '../..' };
      window.myForm = undefined;
      setCustomComponents([...new Set([...previousComponents, 'star-rating'])]);
      document.body.appendChild(block);
      await decorate(block);
      const form = block.querySelector('form');
      assert.ok(form, 'Form must render');
      await waitFor(
        () => window.myForm?.getElement('serviceRating') !== undefined,
        'Model must be available',
      );
      const model = window.myForm;
      const widget = form.querySelector('.star-rating');
      assert.ok(widget, 'Widget must render');
      // Functional gate: the field model is disabled and the native input is disabled.
      assert.strictEqual(model.getElement('serviceRating').enabled, false, 'Model must be disabled');
      assert.strictEqual(form.querySelector('#serviceRating').disabled, true, 'Native input must be disabled');

      const star = form.querySelector('.star-rating-star[data-index="3"]');
      star.click();
      // Allow any (incorrect) async commit a chance to run before asserting.
      await delay(50);

      assert.ok(!model.getElement('serviceRating').value, 'No value committed while disabled');
      assert.equal(
        form.querySelectorAll('.star-rating-star-full').length,
        0,
        'No stars filled while disabled',
      );
    } finally {
      block.remove();
      setCustomComponents(previousComponents);
      window.hlx = previousHlx;
      window.myForm = previousModel;
    }
  });
});
