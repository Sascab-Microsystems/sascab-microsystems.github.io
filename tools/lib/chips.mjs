// Shared chip helpers: honest status lines, key figures and the PDK names.
import { L, site } from './data.mjs';
import { esc, tidy } from './html.mjs';

export const n = (x) => Number(x).toLocaleString('en-US');

export const PDK = {
  sky130A: 'SkyWater SKY130, 130 nm',
  gf180mcuD: 'GlobalFoundries GF180MCU, 180 nm',
  'ihp-sg13g2': 'IHP SG13G2, 130 nm',
};

export const fabricating = (p) => p.id === 'SC-H01';

export function status(lang, p) {
  return fabricating(p)
    ? L(lang, 'BioRLE-2 is in fabrication on Tiny Tapeout (GF180MCU). Silicon not yet received.', 'BioRLE-2 está en fabricación en Tiny Tapeout (GF180MCU). Aún no recibimos el silicio.')
    : L(lang, 'Verified RTL and signed-off layout. Not yet fabricated.', 'RTL verificado y layout firmado. Aún no fabricado.');
}

export const statusShort = (lang, p) => fabricating(p) ? L(lang, 'In fabrication', 'En fabricación') : L(lang, 'Signed-off layout', 'Layout firmado');

// Extra care for products where a careless sentence would mislead.
export function caution(lang, p) {
  const c = {
    'SC-A10': L(lang, 'Encryption products are subject to export rules. We confirm the export classification for your destination before any sale.', 'Los productos de cifrado están sujetos a reglas de exportación. Confirmamos la clasificación de exportación para tu destino antes de cualquier venta.'),
    'SC-H07': L(lang, 'PulseGuard is a component for evaluation and research. It is not a certified safety device; the pump maker owns the safety case.', 'PulseGuard es un componente para evaluación e investigación. No es un dispositivo de seguridad certificado; el fabricante de la bomba es dueño del caso de seguridad.'),
    'SC-H02': L(lang, 'NeuroPulse is a component for evaluation and research. It is not a certified medical device; the stimulator maker owns the safety case.', 'NeuroPulse es un componente para evaluación e investigación. No es un dispositivo médico certificado; el fabricante del estimulador es dueño del caso de seguridad.'),
    'SC-A02': L(lang, 'MAVLink Guard filters command traffic by rule. It adds a layer of protection; it does not make a system secure on its own.', 'MAVLink Guard filtra el tráfico de comandos por reglas. Agrega una capa de protección; no hace seguro un sistema por sí solo.'),
  };
  return c[p.id] || '';
}

export function figures(lang, p) {
  const s = p.silicon, o = p.signoff;
  const rows = [
    [L(lang, 'Process', 'Proceso'), PDK[s.pdk] || s.process],
    [L(lang, 'Die', 'Die'), `${s.die_um[0]} × ${s.die_um[1]} µm`],
    [L(lang, 'Standard cells', 'Celdas estándar'), n(s.cells)],
    [L(lang, 'Clock', 'Reloj'), `${s.clock_mhz} MHz`],
  ];
  if (o.setup_ns != null) rows.push([L(lang, 'Worst setup slack', 'Peor holgura de setup'), `+${o.setup_ns} ns`]);
  if (o.corners) rows.push([L(lang, 'Timing corners', 'Esquinas de timing'), `${o.corners}, ${L(lang, 'all positive', 'todas positivas')}`]);
  return rows;
}

export const dl = (rows, cls = 'facts') => `<dl class="${cls}">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="mono">${tidy(v)}</dd></div>`).join('')}</dl>`;

export const ul = (items, cls = 'ticks') => items?.length ? `<ul class="${cls}">${items.map((x) => `<li>${tidy(x)}</li>`).join('')}</ul>` : '';

// Indicative unit price at 1,000 units, IVA included, only where Julio approved one.
export function unitPrice(lang, p) {
  const v = site.pricing?.unitFrom1kUSD?.[p.id];
  if (!v) return '';
  const usd = v.toFixed(2);
  return L(lang, `Indicative price from US$${usd} per unit at 1,000 units, 16% IVA included. Pre-production price; the final price comes in a written quote.`, `Precio indicativo desde US$${usd} por unidad en 1,000 unidades, con 16% de IVA incluido. Precio de preproducción; el precio final llega en una cotización por escrito.`);
}
