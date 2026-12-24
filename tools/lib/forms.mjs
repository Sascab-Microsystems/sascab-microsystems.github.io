// Forms and contact hooks. Every form posts to a HubSpot form when its GUID is set in data/site.json;
// until then it states plainly that nothing was sent (no fake success).
import { site, L, href } from './data.mjs';
import { esc, ICON } from './html.mjs';

export const endpoint = (kind) => {
  const g = site.hubspot.forms[kind];
  return site.hubspot.portalId && g
    ? `https://api.hsforms.com/submissions/v3/integration/submit/${site.hubspot.portalId}/${g}`
    : '';
};

let uid = 0;
const id = (k) => `${k}-${++uid}`;

export const consent = (lang, extra = '') => {
  const c = id('consent');
  return `<label class="check" for="${c}"><input id="${c}" name="consent" type="checkbox" value="yes" required>
  <span>${L(lang, 'I agree that Sascab Microsystems stores these details to answer me, as described in the', 'Acepto que Sascab Microsystems guarde estos datos para responderme, según el')} <a class="link" href="${href(lang, 'privacy')}">${L(lang, 'privacy notice', 'aviso de privacidad')}</a>.${extra} ${L(lang, 'I can ask for them to be deleted at any time.', 'Puedo pedir que se borren en cualquier momento.')}</span></label>`;
};

export const field = (lang, { name, label, type = 'text', auto = '', required = true, hint = '', options = null, rows = 0, value = '' }) => {
  const f = id(name);
  const req = required ? ' required' : '';
  const ac = auto ? ` autocomplete="${auto}"` : '';
  const h = hint ? `<span class="hint" id="${f}-hint">${hint}</span>` : '';
  const desc = hint ? ` aria-describedby="${f}-hint"` : '';
  let ctl;
  if (options) ctl = `<select class="select" id="${f}" name="${name}"${req}${desc}><option value="">${L(lang, 'Choose one', 'Elige una opción')}</option>${options.map(([v, t]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  else if (rows) ctl = `<textarea class="textarea" id="${f}" name="${name}" rows="${rows}"${req}${desc}>${esc(value)}</textarea>`;
  else ctl = `<input class="input" id="${f}" name="${name}" type="${type}"${ac}${req}${desc} value="${esc(value)}">`;
  return `<div class="field"><label for="${f}">${label}${required ? '' : ` <span class="hint">${L(lang, '(optional)', '(opcional)')}</span>`}</label>${ctl}${h}</div>`;
};

export function leadForm(lang, kind, { button, message = false, company = false, linkedin = false } = {}) {
  return `<form class="form" data-form="${kind}" data-endpoint="${endpoint(kind)}" novalidate>
  ${field(lang, { name: 'firstname', label: L(lang, 'Name', 'Nombre'), auto: 'name' })}
  ${field(lang, { name: 'email', label: L(lang, 'Work email', 'Correo de trabajo'), type: 'email', auto: 'email' })}
  ${company ? field(lang, { name: 'company', label: L(lang, 'Company', 'Empresa'), auto: 'organization' }) : ''}
  ${linkedin ? field(lang, { name: 'linkedin', label: L(lang, 'Your LinkedIn profile URL', 'URL de tu perfil de LinkedIn'), type: 'url', hint: 'https://www.linkedin.com/in/…' }) : ''}
  ${message ? field(lang, { name: 'message', label: L(lang, 'What are you building?', '¿Qué estás construyendo?'), rows: 5 }) : ''}
  <input type="hidden" name="source_page" value="" data-source>
  ${consent(lang)}
  <div class="actions"><button class="btn" type="submit">${button}</button></div>
  <p class="form__status" role="status" aria-live="polite"></p>
</form>`;
}

export function callButton(lang) {
  return site.meetingsUrl
    ? `<a class="btn" href="${esc(site.meetingsUrl)}" rel="noopener">${L(lang, 'Book the 15-minute call', 'Agenda la llamada de 15 minutos')}</a>`
    : `<a class="btn" href="${href(lang, 'contact')}?topic=feasibility-call">${L(lang, 'Book the 15-minute call', 'Agenda la llamada de 15 minutos')}</a>`;
}

export function waLink(lang, text) {
  if (site.whatsapp) {
    return `<a class="btn btn--quiet wa" href="https://wa.me/${esc(site.whatsapp)}?text=${encodeURIComponent(text)}" rel="noopener">${ICON.whatsapp}${L(lang, 'Message us on WhatsApp', 'Escríbenos por WhatsApp')}</a>`;
  }
  return `<a class="btn btn--quiet" href="tel:${site.phone.replace(/\s/g, '')}">${L(lang, 'Call', 'Llama al')} ${esc(site.phone)}</a>`;
}
