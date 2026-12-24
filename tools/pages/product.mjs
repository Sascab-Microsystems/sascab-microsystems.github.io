// Product pages: six scroll chapters with a fixed side index, a lazy 3D teardown and the
// layout viewer page. Every figure comes from data/products.json (imported from the catalog).
import { L, href, site } from '../lib/data.mjs';
import { esc, tidy, page } from '../lib/html.mjs';
import { status, caution, figures, dl, ul, n, PDK, fabricating, unitPrice } from '../lib/chips.mjs';

const CH = (lang) => [
  ['overview', L(lang, 'Overview', 'Resumen')],
  ['use', L(lang, 'What it does', 'Qué hace')],
  ['inside', L(lang, 'Inside the chip', 'Dentro del chip')],
  ['layout', L(lang, 'The layout', 'El layout')],
  ['proof', L(lang, 'How we know it works', 'Cómo sabemos que funciona')],
  ['evaluate', L(lang, 'Evaluate and buy', 'Evaluar y comprar')],
];

export const teardownBlock = (lang, p, { pkg = true } = {}) => `<div class="teardown" data-teardown="${p.id}" data-package="${pkg}" data-shapes="${L(lang, 'shapes', 'figuras')}" data-all="${L(lang, 'All layers', 'Todas las capas')}" data-play="${L(lang, 'Guided tour', 'Recorrido guiado')}" data-stop="${L(lang, 'Stop the tour', 'Detener recorrido')}">
  <div class="teardown__stage" data-stage>
    <img class="teardown__poster" src="/assets/gds/${p.id}/tex/card.webp" alt="${L(lang, 'Layout of', 'Layout de')} ${esc(p.name)}" loading="lazy" decoding="async" width="1600" height="1600">
    ${pkg ? `<button type="button" class="btn teardown__start" data-start>${L(lang, 'Take it apart in 3D', 'Desármalo en 3D')}</button>` : ''}
    <p class="teardown__fallback note" data-fallback hidden>${L(lang, 'This device cannot show the 3D view. The layout image above is the same die.', 'Este dispositivo no puede mostrar la vista 3D. La imagen del layout es el mismo die.')}</p>
  </div>
  <div class="teardown__panel">
    <p class="teardown__readout" data-readout aria-live="polite"></p>
    <label class="teardown__open">${L(lang, 'Disassemble', 'Desarmar')} <input type="range" min="0" max="100" value="${pkg ? 0 : 100}" data-open></label>
    <button type="button" class="btn btn--quiet btn--sm" data-tour>${L(lang, 'Guided tour', 'Recorrido guiado')}</button>
    <ul class="layers" data-layers aria-label="${L(lang, 'Layers', 'Capas')}"></ul>
  </div>
</div>`;

function overview(lang, p) {
  const ds = p.datasheet;
  return `<section class="chapter chapter--hero theme-dark" id="overview" aria-labelledby="p-title">
  <div class="chapter__in prod-hero">
    <div class="prod-hero__copy">
      <p class="prod-id mono">${p.id} <a class="link" href="${href(lang, p.division === 'Healthcare' ? 'healthcare' : 'aeronautics')}">${p.division === 'Healthcare' ? L(lang, 'Healthcare', 'Salud') : L(lang, 'Aeronautics', 'Aeronáutica')}</a></p>
      <h1 id="p-title">${esc(p.name)}</h1>
      <p class="lead">${tidy(p.tagline)}</p>
      <p class="status${fabricating(p) ? ' status--fab' : ''}">${status(lang, p)}</p>
      <div class="actions">
        <a class="btn" href="${href(lang, 'quote')}?product=${p.id}">${L(lang, 'Request a quote', 'Solicitar cotización')}</a>
        ${ds ? `<a class="btn btn--quiet" href="${ds}" download>${L(lang, 'Datasheet (PDF, preliminary)', 'Hoja de datos (PDF, preliminar)')}</a>` : ''}
      </div>
    </div>
    <div class="prod-hero__media"><img src="/assets/gds/${p.id}/tex/card.webp" alt="${L(lang, 'Layout of', 'Layout de')} ${esc(p.name)}, ${esc(PDK[p.silicon.pdk])}, ${p.silicon.die_um[0]} × ${p.silicon.die_um[1]} µm" width="960" height="960" fetchpriority="high" decoding="async"></div>
  </div>
</section>`;
}

function use(lang, p) {
  return `<section class="chapter" id="use" aria-labelledby="c-use">
  <div class="chapter__in two">
    <div><h2 id="c-use">${L(lang, 'What it does', 'Qué hace')}</h2><p>${tidy(p.summary)}</p>${p.replaces ? `<p class="note"><b>${L(lang, 'Replaces', 'Reemplaza')}:</b> ${tidy(p.replaces)}</p>` : ''}</div>
    <div><h3>${L(lang, 'Where it goes', 'Dónde se usa')}</h3>${ul(p.applications)}<h3>${L(lang, 'Who buys it', 'Quién lo compra')}</h3>${ul(p.customers)}</div>
  </div>
</section>`;
}

function inside(lang, p) {
  const pins = p.pinout?.length ? `<details class="pins"><summary>${L(lang, 'Pinout', 'Pinout')} (${p.pinout.length})</summary><table><thead><tr><th scope="col">${L(lang, 'Pin', 'Pin')}</th><th scope="col">${L(lang, 'Signal', 'Señal')}</th></tr></thead><tbody>${p.pinout.map((r) => `<tr><td class="mono">${esc(r.pin)}</td><td class="mono">${esc(r.signal)}</td></tr>`).join('')}</tbody></table></details>` : '';
  return `<section class="chapter" id="inside" aria-labelledby="c-in">
  <div class="chapter__in two">
    <div><h2 id="c-in">${L(lang, 'Inside the chip', 'Dentro del chip')}</h2>${ul(p.features)}</div>
    <div><h3>${L(lang, 'Interfaces', 'Interfaces')}</h3>${ul(p.interfaces)}${p.companions?.length ? `<h3>${L(lang, 'Works with', 'Funciona con')}</h3>${ul(p.companions)}` : ''}${pins}</div>
  </div>
</section>`;
}

function layout(lang, p) {
  return `<section class="chapter theme-dark" id="layout" aria-labelledby="c-lay">
  <div class="chapter__in">
    <div class="head"><h2 id="c-lay">${L(lang, 'The layout, layer by layer', 'El layout, capa por capa')}</h2><p>${L(lang, 'This is the signed-off GDS of this chip, not an illustration. Lift the package and spread the layers.', 'Este es el GDS firmado de este chip, no una ilustración. Levanta el encapsulado y separa las capas.')}</p></div>
    ${teardownBlock(lang, p)}
    <div class="layout-foot">${dl(figures(lang, p))}<a class="btn btn--quiet" href="${href(lang, 'gds', p)}">${L(lang, 'Open the layout viewer', 'Abrir el visor de layout')}</a></div>
  </div>
</section>`;
}

function proof(lang, p) {
  const v = p.verification, o = p.signoff;
  const rows = [
    [L(lang, 'Lint', 'Lint'), v.lint],
    [L(lang, 'Simulation', 'Simulación'), v.simulation],
    v.formal && [L(lang, 'Formal', 'Formal'), v.formal],
    [L(lang, 'Layout checks', 'Verificación de layout'), o.clean ? L(lang, 'DRC, LVS and antenna clean', 'DRC, LVS y antena limpios') : L(lang, 'See the datasheet', 'Ver la hoja de datos')],
    o.setup_ns != null && [L(lang, 'Setup slack', 'Holgura de setup'), `+${o.setup_ns} ns (${o.setup_corner})`],
    o.hold_ns != null && [L(lang, 'Hold slack', 'Holgura de hold'), `+${o.hold_ns} ns (${o.hold_corner})`],
    o.gl && [L(lang, 'Gate-level simulation', 'Simulación a nivel compuerta'), o.gl],
  ].filter(Boolean);
  const sdf = o.sdf?.length ? `<table class="sdf"><caption>${L(lang, 'Gate-level simulation with back-annotated delays', 'Simulación a nivel compuerta con retardos anotados')}</caption><thead><tr><th scope="col">${L(lang, 'Corner', 'Esquina')}</th><th scope="col">${L(lang, 'Result', 'Resultado')}</th><th scope="col">${L(lang, 'Tests', 'Pruebas')}</th></tr></thead><tbody>${o.sdf.map((r) => `<tr><td class="mono">${esc(r.corner)}</td><td>${esc(r.result)}</td><td class="mono">${esc(r.tests)}</td></tr>`).join('')}</tbody></table>` : '';
  return `<section class="chapter" id="proof" aria-labelledby="c-proof">
  <div class="chapter__in two">
    <div><h2 id="c-proof">${L(lang, 'How we know it works', 'Cómo sabemos que funciona')}</h2><p>${L(lang, 'Each gate below ran on this design. The figures come from simulation, static timing and layout sign-off, not from measured silicon.', 'Cada compuerta de abajo corrió sobre este diseño. Las cifras vienen de simulación, timing estático y sign-off de layout, no de silicio medido.')}</p>${p.silicon.power_mw ? `<p class="note">${L(lang, 'Power estimate', 'Potencia estimada')}: <span class="mono">${p.silicon.power_mw} mW</span>, ${tidy(p.silicon.power_note || '')}.</p>` : ''}</div>
    <div>${dl(rows, 'facts facts--proof')}${sdf}</div>
  </div>
</section>`;
}

function evaluate(lang, p) {
  const vers = p.versions?.length ? `<h3>${L(lang, 'Versions', 'Versiones')}</h3><ul class="ticks">${p.versions.map((v) => `<li><b>${tidy(v.version)}</b>: ${tidy(v.highlights || '')}</li>`).join('')}</ul>` : '';
  const care = caution(lang, p);
  return `<section class="chapter section--well" id="evaluate" aria-labelledby="c-ev">
  <div class="chapter__in two">
    <div><h2 id="c-ev">${L(lang, 'Evaluate and buy', 'Evaluar y comprar')}</h2>
      <p>${L(lang, 'Pricing depends on volume, package and process. Tell us the quantity and we reply with prices, lead times and volume options.', 'El precio depende del volumen, el encapsulado y el proceso. Dinos la cantidad y te respondemos con precios, tiempos de entrega y opciones de volumen.')}</p>
      ${unitPrice(lang, p) ? `<p class="note note--care">${unitPrice(lang, p)}</p>` : ''}
      <div class="actions"><a class="btn" href="${href(lang, 'quote')}?product=${p.id}">${L(lang, 'Request a quote', 'Solicitar cotización')}</a><a class="btn btn--quiet" href="${href(lang, 'demo')}?product=${p.id}">${L(lang, 'Request a demo kit', 'Solicitar kit demo')}</a></div>
      ${vers}</div>
    <div><h3>${L(lang, 'Limits to know', 'Límites a considerar')}</h3>${ul(p.limitations)}
      <h3>${L(lang, 'Who owns certification', 'Quién es dueño de la certificación')}</h3><p class="note">${tidy(p.regulatory)}</p>
      ${care ? `<p class="note note--care">${care}</p>` : ''}</div>
  </div>
</section>`;
}

export function product(lang, p) {
  const chapters = CH(lang);
  const index = `<nav class="chapters" data-chapters aria-label="${L(lang, 'On this page', 'En esta página')}"><ol>${chapters.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></nav>`;
  const body = `${index}
${overview(lang, p)}
${use(lang, p)}
${inside(lang, p)}
${layout(lang, p)}
${proof(lang, p)}
${evaluate(lang, p)}`;
  return page({
    lang, key: 'product', product: p,
    title: `${p.name}, ${p.id}`,
    description: tidy(p.tagline),
    body,
    bodyClass: 'is-product',
    scripts: ['/assets/js/teardown.js'],
  });
}

export function layoutPage(lang, p) {
  const body = `<section class="viewer theme-dark" data-viewer="${p.id}" data-loading="${L(lang, 'Loading the vector layout', 'Cargando el layout vectorial')}" data-failed="${L(lang, 'The vector layout could not load. The layer images still work.', 'No se pudo cargar el layout vectorial. Las imágenes de capas siguen funcionando.')}">
  <div class="viewer__head container">
    <div><p class="prod-id mono">${p.id}</p><h1>${L(lang, 'Layout of', 'Layout de')} ${esc(p.name)}</h1><p>${esc(PDK[p.silicon.pdk])}, ${p.silicon.die_um[0]} × ${p.silicon.die_um[1]} µm, ${n(p.silicon.cells)} ${L(lang, 'standard cells', 'celdas estándar')}.</p></div>
    <div class="tabs" role="tablist" aria-label="${L(lang, 'View', 'Vista')}">
      <button type="button" role="tab" id="tab-2d" aria-controls="pane-2d" aria-selected="true">${L(lang, '2D, deep zoom', '2D, zoom profundo')}</button>
      <button type="button" role="tab" id="tab-3d" aria-controls="pane-3d" aria-selected="false" tabindex="-1">${L(lang, '3D, layer stack', '3D, capas apiladas')}</button>
    </div>
  </div>
  <div class="viewer__body container">
    <div role="tabpanel" id="pane-2d" aria-labelledby="tab-2d" class="viewer__pane">
      <div class="viewer__canvas-wrap">
        <canvas tabindex="0" aria-label="${L(lang, 'Chip layout. Drag to pan, scroll or pinch to zoom, arrow keys to move, plus and minus to zoom, 0 to reset.', 'Layout del chip. Arrastra para mover, rueda o pellizco para zoom, flechas para mover, más y menos para zoom, 0 para reiniciar.')}"></canvas>
        <p class="viewer__status" data-status hidden></p>
        <div class="viewer__tools">
          <button type="button" class="btn btn--quiet btn--sm" data-out aria-label="${L(lang, 'Zoom out', 'Alejar')}">−</button>
          <span class="mono" data-zoom>1.0×</span>
          <button type="button" class="btn btn--quiet btn--sm" data-in aria-label="${L(lang, 'Zoom in', 'Acercar')}">+</button>
          <button type="button" class="btn btn--quiet btn--sm" data-reset>${L(lang, 'Fit', 'Ajustar')}</button>
          <span class="mono viewer__coord" data-coord></span>
        </div>
      </div>
      <fieldset class="viewer__layers"><legend>${L(lang, 'Layers', 'Capas')}</legend><ul data-toggles></ul></fieldset>
    </div>
    <div role="tabpanel" id="pane-3d" aria-labelledby="tab-3d" class="viewer__pane" hidden>${teardownBlock(lang, p, { pkg: false })}</div>
    <p class="note"><a class="link" href="${href(lang, 'product', p)}">${L(lang, 'Back to', 'Volver a')} ${esc(p.name)}</a></p>
  </div>
</section>`;
  return page({ lang, key: 'gds', product: p, title: `${L(lang, 'Layout of', 'Layout de')} ${p.name}`, description: `${L(lang, 'Interactive 2D and 3D view of the signed-off GDS layout of', 'Vista interactiva 2D y 3D del layout GDS firmado de')} ${p.name}.`, body, scripts: ['/assets/js/layout.js'] });
}
