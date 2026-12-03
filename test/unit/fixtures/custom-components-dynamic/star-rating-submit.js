import assert from 'assert';
import nock from 'nock';
import multipart from 'parse-multipart-data';
import { getCustomComponents, setCustomComponents } from '../../../../blocks/form/mappings.js';

let previous;
let scope;

export const sample = {
  action: 'http://localhost:3000/submit-success',
  items: [
    {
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
    },
    {
      fieldType: 'button',
      id: 'submit',
      name: 'submit',
      events: { click: 'submitForm()' },
    },
  ],
};

export function before() {
  previous = getCustomComponents();
  window.hlx = { ...window.hlx, codeBasePath: '../..' };
  setCustomComponents(['star-rating']);
  scope = nock('http://localhost:3000')
    .post('/submit-success', function test(body) {
      const contentType = this.headers['content-type'];
      const boundary = contentType.match('multipart/form-data; boundary=(.+)')?.[1];
      const parts = multipart.parse(Buffer.from(body), boundary);
      const data = parts.reduce((acc, part) => ({
        ...acc,
        [part.name]: JSON.parse(part.data.toString()),
      }), {});
      // The submitted rating is the numeric value set through the stars.
      assert.strictEqual(data.data.rating, 3);
      return true;
    })
    .reply(200, { thankYouMessage: 'thanks' });
}

export function op(block) {
  // Click the third star -> value 3 (right-half resolution in JSDOM).
  block.querySelectorAll('.star-rating-star')[2].click();
  const btn = block.querySelector('#submit');
  btn.click();
  block.querySelector('form').dispatchEvent(new Event('submit'));
}

export function expect() {
  assert.equal(scope.isDone(), true, 'submit call was not made with the expected payload');
}

export const opDelay = 100;

export function after() {
  setCustomComponents(previous);
  nock.cleanAll();
}
