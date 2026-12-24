// Build the static site: bundles the 3D scripts with esbuild, then writes every page in English
// (root) and Spanish (/es/). Output is committed; GitHub Pages serves the repository as is.
//   node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { build as esbuild } from 'esbuild';
import { ROOT, products } from './lib/data.mjs';
import { home } from './pages/home.mjs';
import { division } from './pages/division.mjs';
import { product, layoutPage } from './pages/product.mjs';
import { extraPages } from './pages/extra.mjs';

const written = [];
const write = (rel, html) => {
  const file = path.join(ROOT, rel, rel.endsWith('.html') ? '' : 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  written.push(rel);
  return file;
};

fs.rmSync(path.join(ROOT, 'assets/js/chunks'), { recursive: true, force: true });
await esbuild({
  entryPoints: { hero: 'src/js/hero.src.js', teardown: 'src/js/teardown.src.js', layout: 'src/js/layout.src.js' },
  absWorkingDir: ROOT,
  outdir: 'assets/js',
  chunkNames: 'chunks/[name]-[hash]',
  splitting: true,
  bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'none', logLevel: 'warning',
});

for (const lang of ['en', 'es']) {
  const pre = lang === 'es' ? 'es/' : '';
  write(pre || '.', home(lang));
  write(`${pre}healthcare`, division(lang, 'healthcare'));
  write(`${pre}aeronautics`, division(lang, 'aeronautics'));
  for (const p of products) {
    write(`${pre}products/${p.slug}`, product(lang, p));
    write(`${pre}products/${p.slug}/layout`, layoutPage(lang, p));
  }
  for (const [rel, html] of extraPages(lang)) write(`${pre}${rel}`, html);
}
// Old URLs keep working: each becomes a stub that sends visitors to the new page.
const { notes } = await import('./pages/extra.mjs');
const nslug = (k) => notes.find((x) => x.old === k).slug;
const OLD = {
  index: '/', about: '/about/', applications: '/healthcare/', blog: '/notes/', contact: '/contact/',
  legal: '/terms/', licensing: '/#services', privacy: '/privacy/', product: `/products/${products[0].slug}/`,
  technology: '/#flow',
  'post-fabless': `/notes/${nslug('post-fabless')}/`, 'post-lossless': `/notes/${nslug('post-lossless')}/`, 'post-radio-power': `/notes/${nslug('post-radio-power')}/`,
};
const stub = (to) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><link rel="canonical" href="https://sascabmicro.com${to}"><meta http-equiv="refresh" content="0; url=${to}"><script>location.replace(${JSON.stringify(to)} + location.hash)</script></head><body><p><a href="${to}">This page moved. Esta página cambió de lugar.</a></p></body></html>\n`;
let stubs = 0;
for (const [old, to] of Object.entries(OLD)) {
  if (old !== 'index') { fs.writeFileSync(path.join(ROOT, `${old}.html`), stub(to)); stubs++; }
  const es = to.startsWith('/#') ? `/es/${to.slice(1)}` : `/es${to}`;
  fs.writeFileSync(path.join(ROOT, `${old}.es.html`), stub(es)); stubs++;
}
const urls = written.filter((r) => !r.endsWith('.html')).map((r) => `${'https://sascabmicro.com'}/${r === '.' ? '' : r + '/'}`);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://sascabmicro.com/sitemap.xml\n');
console.log(`redirect stubs: ${stubs}, sitemap urls: ${urls.length}`);
fs.writeFileSync(path.join(ROOT, 'data/.built.json'), JSON.stringify(written));
console.log(`built ${written.length} pages`);
