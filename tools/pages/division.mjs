// Division pages (/healthcare/, /aeronautics/): a full-screen showroom of ten chips, then the
// whole range as a grid, then the two ways to evaluate.
import { products, L, href } from '../lib/data.mjs';
import { esc, tidy, page } from '../lib/html.mjs';
import { statusShort, figures, dl, n, PDK } from '../lib/chips.mjs';

const COPY = {
  healthcare: {
    d: 'Healthcare',
    title: ['Healthcare chips', 'Chips para salud'],
    h1: ['Chips for devices that read the body', 'Chips para dispositivos que leen el cuerpo'],
    lede: ['ECG, EEG, EMG, PPG, stethoscope audio and therapy safety, for OEM evaluation and research.', 'ECG, EEG, EMG, PPG, audio de estetoscopio y seguridad en terapia, para evaluación OEM e investigación.'],
    resp: ['Every chip is sold as a component. The device maker owns the medical-device regulatory submission.', 'Cada chip se vende como componente. El fabricante del dispositivo es dueño del trámite regulatorio del dispositivo médico.'],
  },
  aeronautics: {
    d: 'Aeronautics',
    title: ['Aeronautics chips', 'Chips para aeronáutica'],
    h1: ['Chips for avionics and drones', 'Chips para aviónica y drones'],
    lede: ['Flight termination, timing, motor control, radio links and secure telemetry, for OEM evaluation and research.', 'Terminación de vuelo, tiempo, control de motores, enlaces de radio y telemetría segura, para evaluación OEM e investigación.'],
    resp: ['Every chip is sold as a component. The system integrator owns airworthiness and certification.', 'Cada chip se vende como componente. El integrador del sistema es dueño de la aeronavegabilidad y la certificación.'],
  },
};

function showroom(lang, ps) {
  const slides = ps.map((p, i) => `<article class="slide${i === 0 ? ' is-on' : ''}" id="slide-${p.id}" aria-roledescription="${L(lang, 'slide', 'diapositiva')}" aria-label="${i + 1} / ${ps.length}: ${esc(p.name)}" ${i === 0 ? '' : 'aria-hidden="true"'}>
      <div class="slide__media">${(() => { const a = `alt="${L(lang, 'Layout of', 'Layout de')} ${esc(p.name)}, ${esc(PDK[p.silicon.pdk])}" width="960" height="960" decoding="async"`; const u = `/assets/gds/${p.id}/tex/card.webp`; return i === 0 ? `<img src="${u}" ${a} fetchpriority="high">` : `<img data-src="${u}" ${a}><noscript><img src="${u}" ${a} loading="lazy"></noscript>`; })()}</div>
      <div class="slide__copy">
        <p class="slide__id mono">${p.id} <span>${statusShort(lang, p)}</span></p>
        <h2>${esc(p.name)}</h2>
        <p class="lead">${tidy(p.tagline)}</p>
        ${dl(figures(lang, p).slice(0, 4), 'facts facts--slide')}
        <div class="actions"><a class="btn" href="${href(lang, 'product', p)}" ${i === 0 ? '' : 'tabindex="-1"'}>${L(lang, 'See the chip', 'Ver el chip')}</a></div>
      </div>
    </article>`).join('');
  const dots = ps.map((p, i) => `<li><button type="button" class="dot" aria-label="${esc(p.name)}" aria-current="${i === 0}" data-go="${i}"></button></li>`).join('');
  return `<section class="showroom theme-dark" data-showroom aria-roledescription="${L(lang, 'carousel', 'carrusel')}" aria-label="${L(lang, 'Showroom', 'Sala de exhibición')}">
  <div class="showroom__track" aria-live="off">${slides}</div>
  <div class="showroom__bar container">
    <button type="button" class="btn btn--quiet btn--sm" data-prev aria-label="${L(lang, 'Previous chip', 'Chip anterior')}">${L(lang, 'Previous', 'Anterior')}</button>
    <ol class="dots">${dots}</ol>
    <button type="button" class="btn btn--quiet btn--sm" data-next aria-label="${L(lang, 'Next chip', 'Chip siguiente')}">${L(lang, 'Next', 'Siguiente')}</button>
    <button type="button" class="btn btn--quiet btn--sm" data-pause aria-pressed="false" data-play-label="${L(lang, 'Play', 'Reproducir')}" data-pause-label="${L(lang, 'Pause', 'Pausar')}">${L(lang, 'Pause', 'Pausar')}</button>
  </div>
</section>`;
}

function range(lang, ps) {
  return `<section class="section" aria-labelledby="range-title">
  <div class="container">
    <div class="head"><h2 id="range-title">${L(lang, 'The full range', 'La línea completa')}</h2></div>
    <ul class="range">${ps.map((p) => `<li><a class="rangecard" href="${href(lang, 'product', p)}">
      <span class="rangecard__img"><img src="/assets/gds/${p.id}/tex/thumb.webp" alt="" width="320" height="320" loading="lazy" decoding="async"></span>
      <span class="rangecard__id mono">${p.id}</span><b>${esc(p.name)}</b><span>${tidy(p.tagline)}</span>
      <span class="rangecard__meta mono">${esc(PDK[p.silicon.pdk])}, ${n(p.silicon.cells)} ${L(lang, 'cells', 'celdas')}</span></a></li>`).join('')}</ul>
  </div>
</section>`;
}

function evaluate(lang, c) {
  return `<section class="section section--well" aria-labelledby="eval-title">
  <div class="container split">
    <div><h2 id="eval-title">${L(lang, 'Evaluate one in your design', 'Evalúa uno en tu diseño')}</h2>
      <p>${L(lang, 'Ask for pricing at your volume, or for a loaned evaluation kit once your project is qualified.', 'Pide precio a tu volumen, o un kit de evaluación en préstamo una vez calificado tu proyecto.')}</p>
      <p class="note">${L(lang, ...c.resp)}</p></div>
    <div class="actions"><a class="btn" href="${href(lang, 'quote')}">${L(lang, 'Request a quote', 'Solicitar cotización')}</a><a class="btn btn--quiet" href="${href(lang, 'demo')}">${L(lang, 'Request a demo kit', 'Solicitar kit demo')}</a></div>
  </div>
</section>`;
}

export function division(lang, key) {
  const c = COPY[key];
  const ps = products.filter((p) => p.division === c.d);
  const body = `<section class="section section--tight divhero" aria-labelledby="dh">
  <div class="container"><h1 id="dh">${L(lang, ...c.h1)}</h1><p class="lead">${L(lang, ...c.lede)}</p></div>
</section>
${showroom(lang, ps)}
${range(lang, ps)}
${evaluate(lang, c)}`;
  return page({ lang, key, title: L(lang, ...c.title), description: L(lang, ...c.lede), body });
}
