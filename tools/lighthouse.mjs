// Lighthouse gate: performance, accessibility, best practices and SEO on representative pages.
//   node tools/lighthouse.mjs   (static server on :4173)
import lighthouse from 'lighthouse';
import { chromium } from '@playwright/test';

const routes = ['/', '/es/', '/healthcare/', '/products/sc-h01-biorle/', '/products/sc-a10-secure-link-crypto/layout/', '/quote/', '/notes/lossless-or-near-lossless-ecg/'];
const chrome = await chromium.launch({ args: ['--remote-debugging-port=9333'] });
chrome.port = 9333;
const rows = [];
for (const formFactor of ['mobile', 'desktop']) {
  for (const r of routes) {
    const res = await lighthouse(`http://localhost:4173${r}`, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'], formFactor, screenEmulation: formFactor === 'desktop' ? { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false } : undefined, throttlingMethod: 'simulate' });
    const c = res.lhr.categories;
    const s = (k) => (c[k].score == null ? 'n/a' : Math.round(c[k].score * 100));
    const fails = Object.values(res.lhr.audits).filter((a) => (a.score !== null && a.score < 0.9 && a.scoreDisplayMode === 'binary') || a.scoreDisplayMode === 'error').map((a) => a.id + (a.scoreDisplayMode === 'error' ? '(error)' : ''));
    rows.push({ formFactor, route: r, perf: s('performance'), a11y: s('accessibility'), bp: s('best-practices'), seo: s('seo'), lcp: res.lhr.audits['largest-contentful-paint'].displayValue, cls: res.lhr.audits['cumulative-layout-shift'].displayValue, fails: fails.join(' ') });
  }
}
await chrome.close();
console.table(rows);
