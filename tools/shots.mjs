// Review screenshots: one viewport shot per <section> (scrolls to each so lazy images and reveals run).
//   node tools/shots.mjs <route> <prefix> [width] [height]
import { chromium } from '@playwright/test';
const [, , route = '/', prefix = '.hallmark/s', w = '1440', h = '900'] = process.argv;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text() + ' ' + (m.location()?.url || '')); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://localhost:4173${route}`, { waitUntil: 'networkidle' });
const ids = await page.$$eval('main > section, main > article, footer', (els) => els.map((e, i) => { e.dataset.shot = i; return i; }));
for (const i of ids) {
  await page.evaluate((i) => { const el = document.querySelector(`[data-shot="${i}"]`); const t = el.getBoundingClientRect().top + scrollY; scrollTo(0, Math.max(0, t - (i ? 0 : 0))); }, i);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${prefix}${String(i).padStart(2, '0')}.png` });
}
console.log(ids.length, 'shots;', errors.length ? 'errors:\n' + [...new Set(errors)].join('\n') : 'no console errors');
await browser.close();
