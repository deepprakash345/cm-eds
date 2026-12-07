/*
 * Adapted from adobe/skills create-custom-component/assets/e2e/form-harness.js
 * (Apache-2.0), revision 2281c1a1da82256741eebc10112bd84f68ad68cf.
 */
import { createServer } from 'node:http';
import {
  existsSync, readFileSync, realpathSync, statSync,
} from 'node:fs';
import {
  dirname, extname, isAbsolute, join, relative, resolve, sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { test: base, expect } = require('@playwright/test');
const HERE = dirname(fileURLToPath(import.meta.url));

function findRoot(start) {
  let dir = start;
  while (!existsSync(join(dir, 'blocks/form')) || !existsSync(join(dir, 'package.json'))) {
    const parent = dirname(dir);
    if (parent === dir) throw new Error('Cannot locate customer forms project above the harness');
    dir = parent;
  }
  return realpathSync(dir);
}

export const ROOT = findRoot(HERE);
const MIME = {
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.html': 'text/html', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff',
};
const PUBLIC_DIRS = new Set(['blocks', 'scripts', 'styles', 'icons', 'fonts', 'images', 'media']);

export function publicFile(root, pathname) {
  const parts = decodeURIComponent(pathname).split('/').filter(Boolean);
  if (parts.some((part) => part.startsWith('.') || part === 'node_modules' || part.includes('\\'))
      || !(PUBLIC_DIRS.has(parts[0]) || (parts.length === 1 && parts[0].startsWith('media_')))) return null;
  const file = resolve(root, ...parts);
  if (!existsSync(file) || !statSync(file).isFile()) return null;
  const actual = realpathSync(file);
  const rel = relative(root, actual);
  const resolvedParts = rel.split(sep);
  if (isAbsolute(rel) || resolvedParts.some((part) => part.startsWith('.') || part === 'node_modules')
      || !(PUBLIC_DIRS.has(resolvedParts[0]) || (resolvedParts.length === 1 && resolvedParts[0].startsWith('media_')))) return null;
  return actual;
}

export function startStaticServer(root) {
  const server = createServer((req, res) => {
    try {
      const file = publicFile(root, new URL(req.url, 'http://localhost').pathname);
      if (!file) {
        res.writeHead(404);
        res.end('not found');
        return;
      }
      res.writeHead(200, {
        'content-type': MIME[extname(file)] || 'application/octet-stream',
        'cache-control': 'no-store',
      });
      res.end(readFileSync(file));
    } catch (error) {
      res.writeHead(error instanceof URIError ? 400 : 500);
      res.end(error instanceof URIError ? 'invalid path' : 'asset read failed');
      if (!(error instanceof URIError)) server.emit('assetError', error);
    }
  });
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', () => ok(server));
  });
}

const escapeHtml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function formPageHtml(formDef) {
  const head = readFileSync(join(ROOT, 'head.html'), 'utf8');
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(formDef.title || 'Form validation')}</title>${head}
</head><body><header></header><main><div>
<div class="form"><div><div><pre><code>${escapeHtml(JSON.stringify(formDef))}</code></pre></div></div></div>
</div></main><footer></footer></body></html>`;
}

export function loadFormJson(name, file = `${name}.form.json`) {
  return JSON.parse(readFileSync(join(HERE, name, file), 'utf8'));
}

export const test = base.extend({
  formServer: [async ({ browserName }, use) => {
    expect(browserName, 'form validation requires Chromium').toBe('chromium');
    const server = await startStaticServer(ROOT);
    const errors = [];
    server.on('assetError', (error) => errors.push(error.message));
    try {
      await use(`http://127.0.0.1:${server.address().port}`);
    } finally {
      server.closeAllConnections();
      await new Promise((ok, fail) => server.close((error) => (error ? fail(error) : ok())));
    }
    expect(errors, 'local asset server errors').toEqual([]);
  }, { scope: 'worker' }],
  runtimeErrors: [async ({ page, browser }, use, testInfo) => {
    expect(browser.browserType().name(), 'validation requires Chromium').toBe('chromium');
    expect(testInfo.project.ignoreSnapshots, 'snapshot assertions must not be disabled').not.toBe(true);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.stack || error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' || message.text().includes('failed to load component')) {
        errors.push(message.text());
      }
    });
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(`HTTP ${response.status()} ${response.url()}`);
    });
    page.on('requestfailed', (request) => errors.push(`${request.failure()?.errorText} ${request.url()}`));
    await use(errors);
    await testInfo.attach('browser-version', { body: browser.version(), contentType: 'text/plain' });
    if (errors.length || testInfo.status !== testInfo.expectedStatus) {
      await testInfo.attach('runtime-errors', { body: JSON.stringify(errors, null, 2), contentType: 'application/json' });
      if (!page.isClosed()) {
        const path = testInfo.outputPath('failure-page.png');
        await page.screenshot({ fullPage: true, path });
        await testInfo.attach('failure-page', { path, contentType: 'image/png' });
      }
    }
    expect(errors, 'browser errors and failed resources; fixture exclusions must be explicit and narrow').toEqual([]);
  }, { auto: true }],
});

export async function renderForm(page, formServer, formDefinition) {
  const formDef = structuredClone(formDefinition);
  if (!formDef.id) throw new Error('The form fixture needs an id');
  // The form block derives subscription identity from the final action segment.
  formDef.action = `/adobe/forms/af/submit/${formDef.id}`;
  const url = `${formServer}/__form-test__/${encodeURIComponent(formDef.id)}.html`;
  await page.route(url, (route) => route.fulfill({ contentType: 'text/html', body: formPageHtml(formDef) }));
  await page.goto(url);
  await page.waitForFunction(() => window.myForm && document.querySelector('form'));
  await expect(page.locator('[data-component-status="loading"]')).toHaveCount(0);
  await page.waitForFunction(() => [...document.querySelectorAll('link[rel="stylesheet"]')].every((link) => link.sheet));
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(async (image) => {
      if (!image.complete) await image.decode();
      if (!image.naturalWidth) throw new Error(`Image did not load: ${image.src}`);
    }));
  });
}

export const field = (page, id) => page.locator(`[data-id=${JSON.stringify(id)}]`);

export function getModel(page, id, prop = 'value') {
  return page.evaluate(([fid, key]) => {
    const model = window.myForm.getElement(fid);
    if (!model) throw new Error(`No form model field ${fid}`);
    const value = model[key];
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }, [id, prop]);
}

export function setModel(page, id, prop, value) {
  return page.evaluate(([fid, key, next]) => { window.myForm.getElement(fid)[key] = next; }, [id, prop, value]);
}

export function dispatchModelEvent(page, id, type, payload = {}) {
  return page.evaluate(([fid, eventType, data]) => {
    window.myForm.getElement(fid).dispatch({ type: eventType, payload: data });
  }, [id, type, payload]);
}

export async function trackChanges(page, id) {
  await page.evaluate((fid) => {
    window.__fieldChanges ??= {};
    const counts = {};
    window.__fieldChanges[fid] = counts;
    window.myForm.getElement(fid).subscribe((event) => {
      (event.payload?.changes || []).forEach(({ propertyName }) => {
        counts[propertyName] = (counts[propertyName] || 0) + 1;
      });
    }, 'change');
  }, id);
  return (prop = 'value') => page.evaluate(([fid, key]) => window.__fieldChanges[fid][key] || 0, [id, prop]);
}

export { expect };
