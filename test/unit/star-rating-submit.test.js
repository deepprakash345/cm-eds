/* eslint-env mocha */
import assert from 'assert';
import { setTimeout as delay } from 'node:timers/promises';
import nock from 'nock';
import multipart from 'parse-multipart-data';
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

describe('star-rating submission', () => {
  it('submits the committed rating as a number', async function testSubmission() {
    this.timeout(15000);
    const previousComponents = [...getCustomComponents()];
    const previousHlx = window.hlx;
    const previousModel = window.myForm;
    const formId = `star-rating-submit-${Date.now()}`;
    const path = `/${formId}`;
    const message = 'Rating received';
    const block = createBlock({
      id: formId,
      action: `http://localhost:3000${path}`,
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
      }, {
        id: 'submit-rating',
        fieldType: 'button',
        buttonType: 'submit',
        label: { value: 'Submit', visible: true },
        events: { click: 'submitForm()' },
      }],
    });
    let interceptor;
    let requestBody;
    let contentType;

    try {
      window.hlx = { ...previousHlx, codeBasePath: '../..' };
      window.myForm = undefined;
      setCustomComponents([...new Set([...previousComponents, 'star-rating'])]);
      interceptor = nock('http://localhost:3000')
        .post(path, function capture(body) {
          requestBody = body;
          contentType = this.headers['content-type'];
          return true;
        });
      const scope = interceptor.reply(200, { thankYouMessage: message });
      document.body.appendChild(block);
      await decorate(block);
      const form = block.querySelector('form');
      assert.ok(form, 'Form must render');
      await waitFor(
        () => window.myForm?.getElement('serviceRating') !== undefined,
        'Model must be available',
      );
      const model = window.myForm;
      const star = form.querySelector('.star-rating-star[data-index="4"]');
      assert.ok(star, 'Fourth star must render');
      star.click();
      await waitFor(
        () => model.getElement('serviceRating').value === 4,
        'Clicking a star must commit the value to the model',
      );
      assert.strictEqual(form.querySelector('#serviceRating').value, '4');
      const submit = form.querySelector('#submit-rating');
      assert.ok(submit, 'Submit control must render');
      submit.click();
      await waitFor(() => scope.isDone(), 'Submission request must be intercepted');
      await waitFor(
        () => block.querySelector('.form-message.success-message')?.textContent === message,
        'Successful submission must complete',
      );

      const boundary = /boundary="?([^";]+)"?/i.exec(String(contentType))?.[1];
      assert.ok(boundary, 'Submission must use multipart/form-data with a boundary');
      const body = Buffer.isBuffer(requestBody) ? requestBody : Buffer.from(requestBody);
      const parts = multipart.parse(body, boundary);
      const dataParts = parts.filter((part) => part.name === 'data');
      assert.strictEqual(dataParts.length, 1, 'Submission must contain one data part');
      const data = JSON.parse(dataParts[0].data.toString('utf8'));
      assert.ok(Object.hasOwn(data, 'serviceRating'), 'Submitted data must contain the field name');
      assert.strictEqual(data.serviceRating, 4);
      assert.strictEqual(typeof data.serviceRating, 'number');
      scope.done();

      await waitFor(
        () => block.querySelector('form') !== form
          && window.myForm !== model
          && window.myForm?.getElement('serviceRating') !== undefined,
        'Post-submission reset must finish before cleanup',
      );
    } finally {
      if (interceptor) nock.removeInterceptor(interceptor);
      block.remove();
      setCustomComponents(previousComponents);
      window.hlx = previousHlx;
      window.myForm = previousModel;
    }
  });
});
