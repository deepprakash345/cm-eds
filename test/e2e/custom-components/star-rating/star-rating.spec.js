import {
  test, expect, renderForm, loadFormJson, field, getModel, setModel, dispatchModelEvent, trackChanges,
} from '../form-harness.js';
import {
  VIEWPORTS, checkAppearance,
} from '../visual-assertions.js';

const formDef = loadFormJson("star-rating");
const SCOPE = "[data-id=\"field-under-test\"]";

test.beforeEach(async ({ page, formServer }) => {
  // Explicit, narrow fixture routes for the project shell fragments the
  // boilerplate head.html eagerly loads. These are unrelated to the component
  // under test; serve them empty so they do not surface as 404 noise.
  await page.route(/\/(nav|footer)\.plain\.html(\?.*)?$/, (route) => route.fulfill({
    contentType: 'text/html',
    body: '<div></div>',
  }));
  await renderForm(page, formServer, formDef);
});

for (const viewport of VIEWPORTS) {
  test.describe(viewport.name, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test('@appearance default field and form context', async ({ page }, testInfo) => {
      await checkAppearance(page.locator(SCOPE), `${viewport.name}-component.png`, testInfo);
      await checkAppearance(page.locator('main'), `${viewport.name}-form-context.png`, testInfo);
    });

    test('@appearance rating states (empty and full)', async ({ page }, testInfo) => {
      await setModel(page, 'field-under-test', 'value', 0);
      await checkAppearance(page.locator(SCOPE), `${viewport.name}-empty.png`, testInfo);
      await setModel(page, 'field-under-test', 'value', 5);
      await checkAppearance(page.locator(SCOPE), `${viewport.name}-full.png`, testInfo);
    });
  });
}
