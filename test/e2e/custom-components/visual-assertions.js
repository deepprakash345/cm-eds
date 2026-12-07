import { expect } from './form-harness.js';

export const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
];

export async function checkAppearance(locator, name, testInfo) {
  const options = { animations: 'disabled', caret: 'hide', scale: 'css' };
  if (process.env.AEM_FORMS_CAPTURE_ONLY === '1') {
    const path = testInfo.outputPath(name);
    await locator.screenshot({ ...options, path });
    await testInfo.attach(name, {
      path,
      contentType: 'image/png',
    });
  } else {
    await expect(locator).toHaveScreenshot(name, options);
  }
}
