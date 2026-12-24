// Shared HTML helpers: escaping, the page shell, navigation and footer.
import { site, products, L, href, ROUTES } from './data.mjs';

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Plain text from the catalog: no dashes as punctuation (house copy rule), keep hyphenated words.
export const tidy = (s) => esc(String(s ?? '').replace(/\s[\u2013\u2014-]\s/g, ', ').replace(/[\u2013\u2014]/g, ', '));

export const ICON = {
  chevron: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  menu: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" stroke-width="1.5"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
};

export const emblem = (cls = '') => `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true">
  <g class="emblem__shape"><rect x="32" y="32" width="136" height="136"/><path d="M100 8 192 100 100 192 8 100Z"/></g>
  <path class="emblem__s" d="M130 68L83 68L70 81L70 87L83 100L117 100L130 113L130 119L117 132L70 132" fill="none" stroke-width="17" stroke-linejoin="miter"/>
</svg>`;

const wordmark = (lang) => `<a class="wordmark" href="${href(lang, 'home')}"><span class="visually-hidden">Sascab Microsystems, ${L(lang, 'home', 'inicio')}</span>
  ${emblem('emblem')}<svg class="wordmark__lockup" viewBox="0 0 108 30" aria-hidden="true"><text class="wm-name" x="0" y="16">Sascab</text><text class="wm-sub" x="0.5" y="27" letter-spacing="2.35">MICROSYSTEMS</text></svg></a>`;

const division = (d) => products.filter((p) => p.division === d);

const mega = (lang, key, d) => {
  const title = d === 'Healthcare' ? L(lang, 'Healthcare', 'Salud') : L(lang, 'Aeronautics', 'Aeronáutica');
  const line = d === 'Healthcare'
    ? L(lang, 'Ten chips for wearables, monitors and therapy devices, for OEM evaluation.', 'Diez chips para wearables, monitores y equipos de terapia, para evaluación OEM.')
    : L(lang, 'Ten chips for avionics and drones: safety, timing, motors and links.', 'Diez chips para aviónica y drones: seguridad, tiempo, motores y enlaces.');
  return `<div class="mega" id="mega-${key}" data-mega>
  <div class="container mega__in">
    <div class="mega__intro"><h2>${title}</h2><p>${line}</p><a class="link" href="${href(lang, key)}">${L(lang, 'See the division', 'Ver la división')}</a></div>
    <ul class="mega__grid">${division(d).map((p) => `
      <li><a class="chipcard" href="${href(lang, 'product', p)}"><span class="chipcard__img"><img src="/assets/gds/${p.id}/tex/thumb.webp" alt="" width="160" height="120" loading="lazy" decoding="async"></span><b>${esc(p.name)}</b><span>${esc(p.id)}</span></a></li>`).join('')}
    </ul>
  </div></div>`;
};

export const nav = (lang, current, obj = null) => {
  const item = (key, label) => `<li><a class="nav__item" href="${href(lang, key)}"${current === key ? ' aria-current="page"' : ''}>${label}</a></li>`;
  const drop = (key, label, d) => `<li><a class="nav__item" href="${href(lang, key)}" aria-controls="mega-${key}" data-mega-btn${current === key ? ' aria-current="page"' : ''}>${label}${ICON.chevron}</a>${mega(lang, key, d)}</li>`;
  const other = lang === 'en' ? 'es' : 'en';
  return `<a class="skip" href="#main">${L(lang, 'Skip to content', 'Saltar al contenido')}</a>
<header class="nav" data-nav>
  <div class="container nav__in">
    ${wordmark(lang)}
    <nav aria-label="${L(lang, 'Main', 'Principal')}">
      <ul class="nav__links" id="nav-links">
        <li><a class="nav__item" href="${href(lang, 'home')}#services"${current === 'home' ? '' : ''}>${L(lang, 'Services', 'Servicios')}</a></li>
        ${drop('healthcare', L(lang, 'Healthcare', 'Salud'), 'Healthcare')}
        ${drop('aeronautics', L(lang, 'Aeronautics', 'Aeronáutica'), 'Aeronautics')}
        ${item('notes', L(lang, 'Notes', 'Notas'))}
        ${item('about', L(lang, 'About', 'Nosotros'))}
        ${item('contact', L(lang, 'Contact', 'Contacto'))}
        <li><a class="nav__item nav__lang" href="${href(other, current, obj, true)}" hreflang="${other}" lang="${other}" data-lang-switch>${other === 'es' ? 'Español' : 'English'}</a></li>
      </ul>
    </nav>
    <div class="nav__cta"><a class="btn btn--sm" href="${href(lang, 'home')}#call">${L(lang, 'Book a call', 'Agenda una llamada')}</a></div>
    <button class="nav__item nav__menu-btn" type="button" aria-expanded="false" aria-controls="nav-links" data-menu-btn>${ICON.menu}<span class="visually-hidden">${L(lang, 'Menu', 'Menú')}</span></button>
  </div>
</header>`;
};

export const footer = (lang) => `<footer class="footer">
  <div class="container">
    <div class="footer__mast">
      <div>${wordmark(lang)}<p>${L(lang, 'Fabless chip design house in Mexico City. We design silicon; foundries build it.', 'Casa de diseño de chips fabless en la Ciudad de México. Diseñamos el silicio; las fundidoras lo fabrican.')}</p></div>
      <div class="footer__cols">
        <div><h2>${L(lang, 'Work with us', 'Trabaja con nosotros')}</h2><ul>
          <li><a href="${href(lang, 'home')}#services">${L(lang, 'Design services', 'Servicios de diseño')}</a></li>
          <li><a href="${href(lang, 'home')}#study">${L(lang, 'Feasibility study', 'Estudio de factibilidad')}</a></li>
          <li><a href="${href(lang, 'quote')}">${L(lang, 'Request a quote', 'Solicitar cotización')}</a></li>
          <li><a href="${href(lang, 'demo')}">${L(lang, 'Evaluation kits', 'Kits de evaluación')}</a></li></ul></div>
        <div><h2>${L(lang, 'Chips', 'Chips')}</h2><ul>
          <li><a href="${href(lang, 'healthcare')}">${L(lang, 'Healthcare', 'Salud')}</a></li>
          <li><a href="${href(lang, 'aeronautics')}">${L(lang, 'Aeronautics', 'Aeronáutica')}</a></li>
          <li><a href="${href(lang, 'notes')}">${L(lang, 'Engineering notes', 'Notas de ingeniería')}</a></li>
          <li><a href="${href(lang, 'about')}">${L(lang, 'About us', 'Nosotros')}</a></li></ul></div>
        <div><h2>${L(lang, 'Contact', 'Contacto')}</h2><ul>
          <li><a href="mailto:${site.email}">${site.email}</a></li>
          <li><a href="${href(lang, 'contact')}">${L(lang, 'Write to us', 'Escríbenos')}</a></li>
          <li><a href="${href(lang, 'privacy')}">${L(lang, 'Privacy notice', 'Aviso de privacidad')}</a></li>
          <li><a href="${href(lang, 'terms')}">${L(lang, 'Terms of use', 'Términos de uso')}</a></li></ul></div>
      </div>
    </div>
    <div class="footer__legal"><span>© 2026 Sascab Microsystems, Mexico City</span><span>${L(lang, 'Chip figures come from simulation, static timing and layout sign-off, not measured silicon, unless stated.', 'Las cifras de los chips vienen de simulación, timing estático y sign-off de layout, no de silicio medido, salvo que se indique.')}</span></div>
  </div>
</footer>`;

export const page = ({ lang, key, product, title, description, body, scripts = [], preload = [], bodyClass = '' }) => {
  const self = href(lang, key, product, true);
  const alt = href(lang === 'en' ? 'es' : 'en', key, product, true);
  const enUrl = lang === 'en' ? self : alt;
  const esUrl = lang === 'es' ? self : alt;
  const full = `${title}${key === 'home' ? '' : ' | Sascab Microsystems'}`;
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site.origin}${self}">
<link rel="alternate" hreflang="en" href="${site.origin}${enUrl}">
<link rel="alternate" hreflang="es" href="${site.origin}${esUrl}">
<link rel="alternate" hreflang="x-default" href="${site.origin}${enUrl}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${site.origin}${self}"><meta property="og:image" content="${site.origin}/assets/img/og.jpg">
<meta name="theme-color" content="#16191A">
<link rel="icon" href="/assets/img/emblem.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/newsreader-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/hanken-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload.join('\n')}
<link rel="stylesheet" href="/assets/css/site.css?v=${site.version}">
<script>document.documentElement.classList.add('js');</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', '@id': `${site.origin}/#org`, name: 'Sascab Microsystems', alternateName: 'Sascab', url: site.origin, logo: `${site.origin}/assets/img/og.jpg`, email: site.email, description: 'Fabless chip design house in Mexico City: RTL design and verification, RTL to GDS and tapeout, and chips for healthcare and aeronautics.', address: { '@type': 'PostalAddress', addressLocality: 'Mexico City', addressCountry: 'MX' }, founder: [{ '@type': 'Person', name: 'Julio César Izquierdo Azuara', jobTitle: 'Co-founder and CEO' }, { '@type': 'Person', name: 'Bernardo Fuentes Pérez', jobTitle: 'Co-founder and CTO' }], ...(site.linkedin ? { sameAs: [site.linkedin] } : {}) })}</script>
</head>
<body class="${bodyClass}">
${nav(lang, key, product)}
<main id="main">
${body}
</main>
${footer(lang)}
<script type="module" src="/assets/js/site.js?v=${site.version}"></script>
${scripts.map((s) => `<script type="module" src="${s}?v=${site.version}"></script>`).join('\n')}
</body>
</html>
`;
};

export { ROUTES };
