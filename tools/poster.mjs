// Render the hero's first 3D frame to assets/img/hero-chip.webp (the LCP poster and no-WebGL fallback).
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
await page.addInitScript(() => { window.__heroNow = true; });
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__heroReady === true, null, { timeout: 30000 });
await page.addStyleTag({ content: '.nav,.hero__copy,.hero__steps,.hero__caption,.hero__veil{visibility:hidden!important}' });
await page.waitForTimeout(500);
await page.locator('.hero__visual').screenshot({ path: '.cache/hero-poster.png' });
await browser.close();
console.log('poster captured');
