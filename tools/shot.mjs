// Screenshot helper for design review.
//   node tools/shot.mjs <path> <out.png> [width] [height] [scrollY|full] [--poster]
import { chromium } from '@playwright/test';

const [, , route = '/', out = '.hallmark/shot.png', w = '1440', h = '900', scroll = '0'] = process.argv;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://localhost:4173${route}`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
if (scroll === 'full') {
  await page.screenshot({ path: out, fullPage: true });
} else {
  await page.evaluate((y) => window.scrollTo(0, y), +scroll);
  await page.waitForTimeout(900);
  await page.screenshot({ path: out });
}
console.log(errors.length ? 'console errors:\n' + errors.join('\n') : 'no console errors');
await browser.close();
