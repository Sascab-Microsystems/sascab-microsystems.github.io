// Site data and routing. English lives at the root, Spanish under /es/ with the same tree.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/products.json'), 'utf8'));
export const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site.json'), 'utf8'));

// Pick the string for the page language.
export const L = (lang, en, es) => (lang === 'es' && es != null ? es : en);

export const ROUTES = {
  home: '/',
  healthcare: '/healthcare/',
  aeronautics: '/aeronautics/',
  about: '/about/',
  contact: '/contact/',
  quote: '/quote/',
  demo: '/demo/',
  notes: '/notes/',
  privacy: '/privacy/',
  terms: '/terms/',
};

// href(lang, key, product?, exact?) -> path for that page in that language.
export function href(lang, key, item = null, _exact = false) {
  let p;
  if (key === 'product') p = `/products/${item.slug}/`;
  else if (key === 'note') p = `/notes/${item.slug}/`;
  else if (key === 'gds') p = `/products/${item.slug}/layout/`;
  else p = ROUTES[key] || '/';
  return lang === 'es' ? `/es${p}` : p;
}

export const byId = Object.fromEntries(products.map((p) => [p.id, p]));
