import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const built = JSON.parse(fs.readFileSync('data/.built.json', 'utf8'));
const routes = built.map((r) => (r === '.' ? '/' : r.endsWith('.html') ? `/${r}` : `/${r}/`));

function watch(page) {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => { if (r.url().startsWith('http://localhost') && r.status() >= 400 && !r.url().endsWith('/404.html')) errors.push(`${r.status()} ${r.url()}`); });
  return errors;
}

// Every page: loads, no console errors, no broken local requests, no sideways scroll.
test.describe('pages', () => {
  for (const route of routes) {
    test(`loads ${route}`, async ({ page }, info) => {
      // Product and layout pages share one template: desktop runs all, other widths a sample.
      const sample = !/\/products\//.test(route) || /sc-h01|sc-a10|sc-a01/.test(route);
      test.skip(info.project.name !== 'desktop' && !sample, 'template sampled on narrow widths');
      const errors = watch(page);
      const res = await page.goto(route, { waitUntil: 'load' });
      expect(res.status()).toBeLessThan(400);
      await expect(page.locator('h1').first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(1);
      await page.waitForTimeout(300);
      expect(errors).toEqual([]);
    });
  }
});

test('internal links resolve', async ({ page, request }, info) => {
  test.skip(info.project.name !== 'desktop');
  const seen = new Set();
  for (const route of routes.filter((r) => !r.includes('/layout/'))) {
    await page.goto(route);
    for (const h of await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href').split('#')[0].split('?')[0]))) seen.add(h || '/');
  }
  const bad = [];
  for (const h of seen) { const r = await request.get(h); if (r.status() >= 400) bad.push(`${r.status()} ${h}`); }
  expect(bad).toEqual([]);
});

// Never reach the real HubSpot portal from tests: capture the payload instead.
async function fakeHubspot(page, status = 200) {
  const sent = [];
  await page.route('https://api.hsforms.com/**', async (route) => {
    sent.push(JSON.parse(route.request().postData() || '{}'));
    await route.fulfill({ status, contentType: 'application/json', body: '{"inlineMessage":""}' });
  });
  return sent;
}

test('quote form: stepper, validation, packed HubSpot payload', async ({ page }) => {
  const sent = await fakeHubspot(page);
  await page.goto('/quote/?product=SC-A01');
  const qty = page.locator('#qty');
  await expect(qty).toHaveValue('100');
  const [dec, inc] = await page.locator('[data-stepper] button').all();
  await inc.click(); await expect(qty).toHaveValue('110');
  await dec.click(); await expect(qty).toHaveValue('100');
  await dec.click(); await expect(qty).toHaveValue('90');
  await qty.fill('1234'); await expect(qty).toHaveValue('1234');
  await qty.fill('12ab'); await expect(qty).toHaveValue('12');
  await expect(page.locator('select[name="product"]')).toHaveValue('SC-A01');
  await page.click('button[type="submit"]');
  await expect(page.locator('.form__status')).not.toHaveText('');
  await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();
  await page.fill('textarea[name="application"]', 'Flight termination for a 25 kg UAS');
  await page.selectOption('select[name="timeline"]', '3-6');
  await page.fill('input[name="firstname"]', 'Test Buyer');
  await page.fill('input[name="company"]', 'Example Aero');
  await page.fill('input[name="jobtitle"]', 'Hardware lead');
  await page.fill('input[name="email"]', 'buyer@example.com');
  await page.fill('input[name="country"]', 'Mexico');
  await page.check('input[name="consent"]');
  await page.click('button[type="submit"]');
  await expect(page.locator('.form__ok')).toBeVisible();
  expect(sent).toHaveLength(1);
  const names = sent[0].fields.map((f) => f.name).sort();
  expect(names).toEqual(['email', 'firstname', 'message']);
  const message = sent[0].fields.find((f) => f.name === 'message').value;
  expect(message).toContain('Form: quote');
  expect(message).toContain('product: SC-A01');
  expect(message).toContain('Flight termination for a 25 kg UAS');
});

test('every form refuses without consent, and a failed send says so', async ({ page }) => {
  const sent = await fakeHubspot(page, 500);
  for (const r of ['/demo/', '/contact/', '/es/contact/']) {
    await page.goto(r);
    const f = page.locator('form[data-form]').first();
    for (const el of await f.locator('input[required]:not([type=checkbox]), textarea[required]').all()) {
      const t = await el.getAttribute('type');
      await el.fill(t === 'email' ? 'a@example.com' : t === 'url' ? 'https://example.com' : 'Test');
    }
    for (const s of await f.locator('select[required]').all()) await s.selectOption({ index: 1 });
    await f.locator('button[type="submit"]').click();
    await expect(f.locator('.form__status')).toHaveClass(/is-error/);
    const before = sent.length;
    await f.locator('input[name="consent"]').check();
    await f.locator('button[type="submit"]').click();
    await expect(f.locator('.form__status')).toHaveClass(/is-error/);
    expect(sent.length).toBe(before + 1);
  }
});

test('showroom: next, dots, pause', async ({ page }) => {
  await page.goto('/aeronautics/');
  const on = page.locator('.slide.is-on h2');
  const first = await on.innerText();
  await page.click('[data-next]');
  await expect(on).not.toHaveText(first);
  await page.click('[data-go="4"]');
  await expect(page.locator('[data-go="4"]')).toHaveAttribute('aria-current', 'true');
  const pause = page.locator('[data-pause]');
  const before = await pause.getAttribute('aria-pressed');
  await pause.click();
  await expect(pause).not.toHaveAttribute('aria-pressed', before);
  await expect(page.locator('.slide.is-on a.btn')).toHaveAttribute('href', /\/products\//);
});

test('navigation: mega panel and mobile menu', async ({ page }, info) => {
  await page.goto('/');
  if (info.project.name === 'desktop') {
    const b = page.locator('[data-mega-btn]').first();
    await b.click();
    await expect(b).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.mega.is-open .chipcard').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(b).toHaveAttribute('aria-expanded', 'false');
  } else {
    const m = page.locator('[data-menu-btn]');
    await expect(m).toBeVisible();
    await m.click();
    await expect(m).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#nav-links')).toBeVisible();
  }
  const sw = page.locator('[data-lang-switch]');
  await expect(sw).toHaveAttribute('href', '/es/');
});

test('product teardown loads on request and responds', async ({ page }) => {
  await page.goto('/products/sc-a01-fts-sentinel/');
  await page.locator('#layout').scrollIntoViewIfNeeded();
  await page.click('[data-start]');
  await page.waitForSelector('.teardown.is-live', { timeout: 45000 });
  await page.locator('.layerbtn').nth(1).click();
  await expect(page.locator('.layerbtn').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-readout]')).toContainText('GDS');
  await page.click('[data-tour]');
  await expect(page.locator('[data-tour]')).toHaveText(/Stop/);
});

test('layout viewer: deep zoom decodes vectors, layers toggle, 3D tab', async ({ page }, info) => {
  test.skip(info.project.name === 'tablet');
  await page.goto('/products/sc-a10-secure-link-crypto/layout/');
  await page.click('[data-in]');
  await expect(page.locator('[data-zoom]')).not.toHaveText('1.0×');
  await page.evaluate(() => window.__viewer.zoomAt(20, 300, 300));
  await page.waitForFunction(() => window.__viewer.vec, null, { timeout: 60000 });
  const box = page.locator('[data-toggles] input').first();
  const was = await box.isChecked();
  await box.click();
  expect(await box.isChecked()).toBe(!was);
  await page.click('[data-reset]');
  await page.click('#tab-3d');
  await expect(page.locator('#pane-3d')).toBeVisible();
  await page.waitForSelector('#pane-3d .teardown.is-live', { timeout: 45000 });
});

test('old URLs redirect to the new pages', async ({ page }) => {
  for (const [from, to] of [['/blog.html', '/notes/'], ['/product.es.html', '/es/products/sc-h01-biorle/'], ['/post-lossless.html', '/notes/lossless-or-near-lossless-ecg/'], ['/index.es.html', '/es/']]) {
    await page.goto(from);
    await page.waitForURL(`**${to}`);
  }
});

test('honesty: no forbidden claims anywhere', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const bad = /FDA[- ](cleared|approved)|COFEPRIS[- ](approved|registered)|DO-254 (certified|compliant)|military[- ]grade|out of stock|patent[- ]clear|aerospace/i;
  const hits = [];
  for (const route of routes) {
    await page.goto(route);
    const t = (await page.locator('body').innerText()).replace(/\b(Not|No)\b[^.;]*certified/gi, '');
    const m = t.match(bad);
    if (m) hits.push(`${route}: ${m[0]}`);
  }
  expect(hits).toEqual([]);
});
