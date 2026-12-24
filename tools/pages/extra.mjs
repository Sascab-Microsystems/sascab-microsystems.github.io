// Quote, demo, contact, about, notes, privacy, terms and 404.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, products, site, L, href } from '../lib/data.mjs';
import { esc, tidy, page } from '../lib/html.mjs';
import { field, consent, endpoint, callButton, waLink } from '../lib/forms.mjs';

const notes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/notes.json'), 'utf8'));
export { notes };

const productOptions = (lang) => [
  ...products.map((p) => [p.id, `${p.id} ${p.name}`]),
  ['design-services', L(lang, 'Design services (custom chip)', 'Servicios de diseño (chip a la medida)')],
];
const timeline = (lang) => [
  ['0-3', L(lang, 'Within 3 months', 'En menos de 3 meses')],
  ['3-6', L(lang, '3 to 6 months', '3 a 6 meses')],
  ['6-12', L(lang, '6 to 12 months', '6 a 12 meses')],
  ['12+', L(lang, 'More than 12 months', 'Más de 12 meses')],
  ['exploring', L(lang, 'Still exploring', 'Aún explorando')],
];

const status = `<p class="form__status" role="status" aria-live="polite"></p>`;
const hiddenSource = `<input type="hidden" name="source_page" value="" data-source>`;

const pageHead = (h1, lede) => `<section class="section section--tight pagehead"><div class="container"><h1>${h1}</h1>${lede ? `<p class="lead">${lede}</p>` : ''}</div></section>`;

function stepper(lang) {
  return `<div class="field"><label for="qty">${L(lang, 'Quantity (units)', 'Cantidad (unidades)')}</label>
  <div class="stepper" data-stepper>
    <button type="button" class="stepper__btn" aria-label="${L(lang, 'Fewer units', 'Menos unidades')}">−</button>
    <input class="input stepper__input" id="qty" name="quantity" inputmode="numeric" pattern="[0-9]*" value="100" required aria-describedby="qty-hint">
    <button type="button" class="stepper__btn" aria-label="${L(lang, 'More units', 'Más unidades')}">+</button>
  </div><span class="hint" id="qty-hint">${L(lang, 'Steps of 10. Type any number.', 'Pasos de 10. Escribe cualquier número.')}</span></div>`;
}

const person = (lang) => [
  field(lang, { name: 'firstname', label: L(lang, 'Name', 'Nombre'), auto: 'name' }),
  field(lang, { name: 'company', label: L(lang, 'Company', 'Empresa'), auto: 'organization' }),
  field(lang, { name: 'jobtitle', label: L(lang, 'Role', 'Puesto'), auto: 'organization-title' }),
  field(lang, { name: 'email', label: L(lang, 'Work email', 'Correo de trabajo'), type: 'email', auto: 'email' }),
  field(lang, { name: 'phone', label: L(lang, 'Phone', 'Teléfono'), type: 'tel', auto: 'tel', required: false }),
  field(lang, { name: 'country', label: L(lang, 'Country', 'País'), auto: 'country-name' }),
].join('\n');

const QUOTE_DONE = ['We received your request. An engineer will contact you within 24–48 hours with pricing, lead times and volume options.', 'Recibimos tu solicitud. Un ingeniero te contactará en 24 a 48 horas con precios, tiempos de entrega y opciones de volumen.'];

function quote(lang) {
  const form = `<form class="form form--wide" data-form="quote" data-endpoint="${endpoint('quote')}" data-done-title="${L(lang, 'Request received', 'Solicitud recibida')}" data-done="${L(lang, ...QUOTE_DONE)}" novalidate>
  <fieldset><legend>${L(lang, 'What you need', 'Qué necesitas')}</legend>
    ${field(lang, { name: 'product', label: L(lang, 'Chip', 'Chip'), options: productOptions(lang) })}
    ${stepper(lang)}
    ${field(lang, { name: 'application', label: L(lang, 'Application', 'Aplicación'), rows: 3, hint: L(lang, 'The device it goes into and what it must do.', 'El dispositivo donde va y lo que debe hacer.') })}
    ${field(lang, { name: 'timeline', label: L(lang, 'Timeline', 'Calendario'), options: timeline(lang) })}
  </fieldset>
  <fieldset><legend>${L(lang, 'Who you are', 'Quién eres')}</legend>${person(lang)}</fieldset>
  ${hiddenSource}${consent(lang)}
  <div class="actions"><button class="btn" type="submit">${L(lang, 'Request the quote', 'Solicitar la cotización')}</button></div>
  ${status}
</form>`;
  const body = `${pageHead(L(lang, 'Request a quote', 'Solicita una cotización'), L(lang, 'Prices depend on volume, package and process. Tell us the quantity and an engineer replies with prices, lead times and volume options.', 'El precio depende del volumen, el encapsulado y el proceso. Dinos la cantidad y un ingeniero te responde con precios, tiempos de entrega y opciones de volumen.'))}
<section class="section"><div class="container split split--form">
  <div class="aside"><h2>${L(lang, 'What happens next', 'Qué sigue')}</h2>
    <ol class="steps"><li>${L(lang, 'An engineer reads your request, not a bot.', 'Un ingeniero lee tu solicitud, no un bot.')}</li><li>${L(lang, 'You get prices, lead times and volume options by email.', 'Recibes precios, tiempos de entrega y opciones de volumen por correo.')}</li><li>${L(lang, 'If the fit is unclear, we suggest a 15-minute call.', 'Si el ajuste no es claro, te proponemos una llamada de 15 minutos.')}</li></ol>
    <p class="note">${L(lang, 'Nothing is charged on this site. Quotes are sent by email.', 'En este sitio no se cobra nada. Las cotizaciones se envían por correo.')}</p></div>
  <div>${form}</div>
</div></section>`;
  return page({ lang, key: 'quote', title: L(lang, 'Request a quote', 'Solicita una cotización'), description: L(lang, 'Request pricing, lead times and volume options for any Sascab chip.', 'Solicita precios, tiempos de entrega y opciones de volumen para cualquier chip de Sascab.'), body });
}

function demo(lang) {
  const vol = [['<1k', L(lang, 'Under 1,000 units a year', 'Menos de 1,000 unidades al año')], ['1k-10k', L(lang, '1,000 to 10,000', '1,000 a 10,000')], ['10k-100k', L(lang, '10,000 to 100,000', '10,000 a 100,000')], ['100k+', L(lang, 'Over 100,000', 'Más de 100,000')], ['research', L(lang, 'Research, no volume yet', 'Investigación, sin volumen aún')]];
  const form = `<form class="form form--wide" data-form="demo" data-endpoint="${endpoint('demo')}" data-done-title="${L(lang, 'Registration received', 'Registro recibido')}" data-done="${L(lang, 'We received your registration. An engineer will contact you within 24 to 48 hours to schedule the qualification call.', 'Recibimos tu registro. Un ingeniero te contactará en 24 a 48 horas para agendar la llamada de calificación.')}" novalidate>
  <fieldset><legend>${L(lang, 'Your project', 'Tu proyecto')}</legend>
    ${field(lang, { name: 'product', label: L(lang, 'Chip to evaluate', 'Chip a evaluar'), options: productOptions(lang).slice(0, -1) })}
    ${field(lang, { name: 'application', label: L(lang, 'Application and how you would test it', 'Aplicación y cómo lo probarías'), rows: 4 })}
    ${field(lang, { name: 'annual_volume', label: L(lang, 'Expected volume', 'Volumen esperado'), options: vol })}
    ${field(lang, { name: 'timeline', label: L(lang, 'Timeline', 'Calendario'), options: timeline(lang) })}
  </fieldset>
  <fieldset><legend>${L(lang, 'Who you are', 'Quién eres')}</legend>${person(lang)}</fieldset>
  ${hiddenSource}${consent(lang)}
  <div class="actions"><button class="btn" type="submit">${L(lang, 'Register for a demo kit', 'Registrarme para un kit demo')}</button></div>
  ${status}
</form>`;
  const body = `${pageHead(L(lang, 'Request a demo kit', 'Solicita un kit demo'), L(lang, 'We loan evaluation kits to qualified projects, free of charge, after a short call.', 'Prestamos kits de evaluación a proyectos calificados, sin costo, después de una llamada corta.'))}
<section class="section"><div class="container split split--form">
  <div class="aside"><h2>${L(lang, 'How the loan works', 'Cómo funciona el préstamo')}</h2>
    <ol class="steps"><li>${L(lang, 'Register your project here.', 'Registra tu proyecto aquí.')}</li><li>${L(lang, 'A 15-minute qualification call with an engineer.', 'Una llamada de calificación de 15 minutos con un ingeniero.')}</li><li>${L(lang, 'We ship the kit on loan with its documentation.', 'Enviamos el kit en préstamo con su documentación.')}</li></ol>
    <p class="note">${L(lang, 'Depending on the chip, the kit runs the verified RTL on an FPGA board or uses silicon samples when they exist. We confirm which on the call.', 'Según el chip, el kit corre el RTL verificado en una tarjeta FPGA o usa muestras de silicio cuando existan. Lo confirmamos en la llamada.')}</p></div>
  <div>${form}</div>
</div></section>`;
  return page({ lang, key: 'demo', title: L(lang, 'Request a demo kit', 'Solicita un kit demo'), description: L(lang, 'Register your project for a loaned Sascab evaluation kit.', 'Registra tu proyecto para un kit de evaluación de Sascab en préstamo.'), body });
}

function contact(lang) {
  const topics = [['general', L(lang, 'General question', 'Pregunta general')], ['feasibility-call', L(lang, 'Free 15-minute feasibility call', 'Llamada de factibilidad gratis de 15 minutos')], ['feasibility-study', L(lang, 'Feasibility study', 'Estudio de factibilidad')], ['design-services', L(lang, 'Chip design services', 'Servicios de diseño de chips')], ['training', L(lang, 'Chip design training', 'Capacitación en diseño de chips')], ['press', L(lang, 'Press or partnership', 'Prensa o alianzas')]];
  const form = `<form class="form form--wide" data-form="contact" data-endpoint="${endpoint('contact')}" novalidate>
    ${field(lang, { name: 'topic', label: L(lang, 'Topic', 'Tema'), options: topics })}
    ${field(lang, { name: 'firstname', label: L(lang, 'Name', 'Nombre'), auto: 'name' })}
    ${field(lang, { name: 'email', label: L(lang, 'Work email', 'Correo de trabajo'), type: 'email', auto: 'email' })}
    ${field(lang, { name: 'company', label: L(lang, 'Company', 'Empresa'), auto: 'organization', required: false })}
    ${field(lang, { name: 'message', label: L(lang, 'Message', 'Mensaje'), rows: 5 })}
    ${hiddenSource}${consent(lang)}
    <div class="actions"><button class="btn" type="submit">${L(lang, 'Send message', 'Enviar mensaje')}</button></div>
    ${status}
  </form>`;
  const body = `${pageHead(L(lang, 'Contact', 'Contacto'), L(lang, 'Write, call or book 15 minutes. An engineer answers.', 'Escribe, llama o agenda 15 minutos. Responde un ingeniero.'))}
<section class="section"><div class="container split split--form">
  <div class="aside">
    <h2>${L(lang, 'Direct lines', 'Líneas directas')}</h2>
    <p><a class="link" href="mailto:${site.email}">${site.email}</a></p>
    <div class="actions actions--stack">${callButton(lang)}${waLink(lang, L(lang, 'Hello Sascab, I would like to talk about a chip.', 'Hola Sascab, quiero platicar sobre un chip.'))}</div>
    <p class="note">${L(lang, 'Mexico City. We work with customers in any country, in English or Spanish.', 'Ciudad de México. Trabajamos con clientes de cualquier país, en inglés o español.')}</p>
  </div>
  <div>${form}</div>
</div></section>`;
  return page({ lang, key: 'contact', title: L(lang, 'Contact', 'Contacto'), description: L(lang, 'Contact Sascab Microsystems: email, phone, WhatsApp or a 15-minute call.', 'Contacta a Sascab Microsystems: correo, teléfono, WhatsApp o una llamada de 15 minutos.'), body });
}

function about(lang) {
  const tl = [
    ['2026', L(lang, 'BioRLE-1, our lossless ECG compressor, hardened and passed every Tiny Tapeout check on SkyWater SKY130. Tapeout-ready, not fabricated.', 'BioRLE-1, nuestro compresor de ECG sin pérdida, se endureció y pasó todas las verificaciones de Tiny Tapeout en SkyWater SKY130. Listo para tapeout, no fabricado.')],
    ['2026', L(lang, 'BioRLE-2 went to fabrication on Tiny Tapeout GF 26e, GlobalFoundries GF180MCU, project 7457.', 'BioRLE-2 entró a fabricación en Tiny Tapeout GF 26e, GlobalFoundries GF180MCU, proyecto 7457.')],
    ['2026', L(lang, 'Twenty chip designs for healthcare and aeronautics verified and signed off, across three open process kits.', 'Veinte diseños de chips para salud y aeronáutica verificados y firmados, en tres kits de proceso abiertos.')],
    ['2026', L(lang, 'Sascab joined the ITF startup program.', 'Sascab se integró al programa de startups ITF.')],
  ];
  const body = `${pageHead(L(lang, 'A chip design house in Mexico City', 'Una casa de diseño de chips en la Ciudad de México'), L(lang, 'We design, verify and tape out digital chips, and we teach others to do it.', 'Diseñamos, verificamos y llevamos a tapeout chips digitales, y enseñamos a otros a hacerlo.'))}
<section class="section"><div class="container two">
  <div><h2>${L(lang, 'Why we exist', 'Por qué existimos')}</h2>
    <p>${L(lang, 'Mexico builds medical devices and aircraft parts. We want more of the chips inside them designed here too, to the standard the rest of the industry uses.', 'México fabrica dispositivos médicos y partes de aeronaves. Queremos que más de los chips que llevan dentro también se diseñen aquí, con el estándar que usa el resto de la industria.')}</p>
    <p>${L(lang, 'Sascab was founded by two physicists, Julio César Izquierdo Azuara and Bernardo Fuentes Pérez.', 'Sascab la fundaron dos físicos, Julio César Izquierdo Azuara y Bernardo Fuentes Pérez.')}</p></div>
  <div><h2>${L(lang, 'How we work', 'Cómo trabajamos')}</h2>
    <ul class="ticks"><li>${L(lang, 'Fabless: we design, a foundry manufactures.', 'Fabless: nosotros diseñamos, una fundidora fabrica.')}</li><li>${L(lang, 'Every claim on this site points to a test, a proof or a sign-off report.', 'Cada afirmación de este sitio apunta a una prueba, una demostración formal o un reporte de sign-off.')}</li><li>${L(lang, 'Open process kits and open tools, so customers can inspect and reproduce our flow.', 'Kits de proceso y herramientas abiertas, para que los clientes puedan revisar y reproducir nuestro flujo.')}</li></ul></div>
</div></section>
<section class="section" aria-labelledby="team"><div class="container">
  <div class="head"><h2 id="team">${L(lang, 'Founders', 'Fundadores')}</h2></div>
  <div class="two">
    <div><h3>Julio César Izquierdo Azuara</h3><p class="muted">${L(lang, 'Co-founder and CEO', 'Cofundador y director general')}</p><p>${L(lang, 'Physicist. Leads chip architecture, RTL to GDS and the business.', 'Físico. Dirige la arquitectura de los chips, el flujo de RTL a GDS y el negocio.')}</p></div>
    <div><h3>Bernardo Fuentes Pérez</h3><p class="muted">${L(lang, 'Co-founder and CTO', 'Cofundador y director de tecnología')}</p><p>${L(lang, 'Physicist and software developer. Leads verification: testbenches, formal proofs and sign-off.', 'Físico y desarrollador de software. Dirige la verificación: bancos de prueba, demostraciones formales y sign-off.')}</p></div>
  </div>
</div></section>
<section class="section section--well" aria-labelledby="tl"><div class="container">
  <div class="head"><h2 id="tl">${L(lang, 'So far', 'Hasta ahora')}</h2></div>
  <ol class="timeline">${tl.map(([y, t]) => `<li><span class="mono">${y}</span><p>${t}</p></li>`).join('')}</ol>
</div></section>
<section class="section"><div class="container split"><div><h2>${L(lang, 'Work with us', 'Trabaja con nosotros')}</h2><p>${L(lang, 'Design services, our own chips or training for your team.', 'Servicios de diseño, nuestros chips o capacitación para tu equipo.')}</p></div><div class="actions">${callButton(lang)}<a class="btn btn--quiet" href="${href(lang, 'contact')}">${L(lang, 'Contact', 'Contacto')}</a></div></div></section>`;
  return page({ lang, key: 'about', title: L(lang, 'About us and our founders', 'Nosotros y nuestros fundadores'), description: L(lang, 'Sascab Microsystems is a fabless chip design house in Mexico City, founded by physicists Julio César Izquierdo Azuara and Bernardo Fuentes Pérez.', 'Sascab Microsystems es una casa de diseño de chips fabless en la Ciudad de México, fundada por los físicos Julio César Izquierdo Azuara y Bernardo Fuentes Pérez.'), body });
}

const fmtDate = (lang, d) => new Date(d + 'T12:00:00Z').toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { year: 'numeric', month: 'long' });

function notesIndex(lang) {
  const body = `${pageHead(L(lang, 'Notes', 'Notas'), L(lang, 'Short essays on the engineering and business decisions behind our chips.', 'Ensayos cortos sobre las decisiones de ingeniería y negocio detrás de nuestros chips.'))}
<section class="section"><div class="container"><ul class="notes">${notes.map((n) => { const c = n[lang]; return `<li><a class="notecard" href="${href(lang, 'note', n)}"><span class="mono">${fmtDate(lang, n.date)}</span><b>${tidy(c.title)}</b><span>${tidy(c.lede)}</span></a></li>`; }).join('')}</ul></div></section>`;
  return page({ lang, key: 'notes', title: L(lang, 'Notes', 'Notas'), description: L(lang, 'Engineering notes from Sascab Microsystems.', 'Notas de ingeniería de Sascab Microsystems.'), body });
}

function note(lang, n) {
  const c = n[lang];
  const html = c.body.map((b) => (b.t === 'ul' ? `<ul class="ticks">${b.items.map((i) => `<li>${tidy(i)}</li>`).join('')}</ul>` : b.t === 'p' ? `<p>${tidy(b.x)}</p>` : `<${b.t}>${tidy(b.x)}</${b.t}>`)).join('\n');
  const body = `<article class="section article"><div class="container prose">
  <p class="mono">${fmtDate(lang, n.date)}</p>
  <h1>${tidy(c.title)}</h1><p class="lead">${tidy(c.lede)}</p>
  ${html}
  <p><a class="link" href="${href(lang, 'notes')}">${L(lang, 'All notes', 'Todas las notas')}</a></p>
</div></article>`;
  return page({ lang, key: 'note', product: n, title: tidy(c.title), description: tidy(c.lede), body });
}

function privacy(lang) {
  const en = `<h2>Who is responsible</h2><p>${site.legal.name}, trading as ${site.legal.tradeName}, ${site.legal.address ? `with address at ${site.legal.address}` : 'Mexico City, Mexico'}, is responsible for the personal data you give us on this site. Contact for any privacy matter: <a class="link" href="mailto:${site.email}">${site.email}</a>.${site.legal.address ? '' : ' <span class="fill">Address for notices to be completed before launch.</span>'}</p>
<h2>What we collect</h2><p>Only what you type into a form: name, company, role, work email, phone, country, the chip and quantity you ask about, your application, timeline and message, and, if you choose, your LinkedIn profile URL. We also record the page the form was sent from. We do not collect sensitive personal data.</p>
<h2>Why we use it</h2><p>Primary purposes: to answer your request, prepare quotes, qualify and ship evaluation kits, schedule calls and deliver what you asked for. Secondary purpose, only if you opt in: to send you occasional technical notes. You can refuse the secondary purpose at any time without losing the primary ones.</p>
<h2>Who processes it for us</h2><p>Forms are stored in our customer database (HubSpot, United States). Payments for the feasibility study, when enabled, are handled by Stripe; we never see your card. The site is hosted on GitHub Pages. These providers act on our instructions. We do not sell or rent personal data.</p>
<h2>Cookies and analytics</h2><p>This site sets no advertising cookies. Any analytics we add will be privacy-friendly and will only run with your consent.</p>
<h2>Your rights</h2><p>Under Mexico's Federal Law on the Protection of Personal Data Held by Private Parties you can access, rectify, cancel or oppose the use of your data (ARCO rights) and withdraw consent. If you are in the European Union, the GDPR also gives you the rights of erasure, restriction and portability. Write to <a class="link" href="mailto:${site.email}">${site.email}</a>; we answer within 20 business days.</p>
<h2>How long we keep it</h2><p>As long as we have an active conversation or contract with you, and then only as long as the law requires.</p>
<h2>Changes</h2><p>We publish any change to this notice on this page with its date. Last updated: December 2026.</p>`;
  const es = `<h2>Responsable</h2><p>${site.legal.name}, con nombre comercial ${site.legal.tradeName}, ${site.legal.address ? `con domicilio en ${site.legal.address}` : 'Ciudad de México, México'}, es responsable de los datos personales que nos das en este sitio. Contacto para cualquier tema de privacidad: <a class="link" href="mailto:${site.email}">${site.email}</a>.${site.legal.address ? '' : ' <span class="fill">Domicilio para oír y recibir notificaciones por completar antes del lanzamiento.</span>'}</p>
<h2>Qué datos recabamos</h2><p>Solo lo que escribes en un formulario: nombre, empresa, puesto, correo de trabajo, teléfono, país, el chip y la cantidad que te interesan, tu aplicación, calendario y mensaje, y, si lo eliges, la URL de tu perfil de LinkedIn. También registramos la página desde la que enviaste el formulario. No recabamos datos personales sensibles.</p>
<h2>Para qué los usamos</h2><p>Finalidades primarias: responder tu solicitud, preparar cotizaciones, calificar y enviar kits de evaluación, agendar llamadas y entregar lo que pediste. Finalidad secundaria, solo si la aceptas: enviarte notas técnicas ocasionales. Puedes negarte a la finalidad secundaria en cualquier momento sin perder las primarias.</p>
<h2>Quién los trata por nosotros</h2><p>Los formularios se guardan en nuestra base de clientes (HubSpot, Estados Unidos). Los pagos del estudio de factibilidad, cuando se habiliten, los procesa Stripe; nunca vemos tu tarjeta. El sitio está alojado en GitHub Pages. Estos proveedores actúan bajo nuestras instrucciones. No vendemos ni rentamos datos personales.</p>
<h2>Cookies y analítica</h2><p>Este sitio no usa cookies de publicidad. La analítica que agreguemos respetará la privacidad y solo funcionará con tu consentimiento.</p>
<h2>Tus derechos</h2><p>Conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares puedes acceder, rectificar, cancelar u oponerte al uso de tus datos (derechos ARCO) y revocar tu consentimiento. Si estás en la Unión Europea, el RGPD también te da los derechos de supresión, limitación y portabilidad. Escribe a <a class="link" href="mailto:${site.email}">${site.email}</a>; respondemos en un máximo de 20 días hábiles.</p>
<h2>Cuánto tiempo los conservamos</h2><p>Mientras tengamos una conversación o contrato activo contigo, y después solo el tiempo que exija la ley.</p>
<h2>Cambios</h2><p>Publicamos cualquier cambio a este aviso en esta página con su fecha. Última actualización: diciembre de 2026.</p>`;
  const body = `<article class="section article"><div class="container prose"><h1>${L(lang, 'Privacy notice', 'Aviso de privacidad')}</h1>${L(lang, en, es)}</div></article>`;
  return page({ lang, key: 'privacy', title: L(lang, 'Privacy notice', 'Aviso de privacidad'), description: L(lang, 'How Sascab Microsystems collects and uses personal data.', 'Cómo Sascab Microsystems recaba y usa datos personales.'), body });
}

function terms(lang) {
  const en = `<h2>Use of this site</h2><p>This site describes Sascab Microsystems, its services and its chip designs. You may read, link to and share its pages. Do not copy the layouts, datasheets or text for commercial use without our written permission.</p>
<h2>Figures and status</h2><p>Unless stated otherwise, chip figures come from simulation, static timing analysis and layout sign-off, not from measured silicon. Datasheets are preliminary. Each product page states whether the chip is in fabrication or has a signed-off layout only.</p>
<h2>No certification claims</h2><p>Our chips are components for evaluation, research and integration. They are not certified medical devices or certified avionics. The maker of the end product owns its regulatory approval.</p>
<h2>Quotes and orders</h2><p>Nothing is sold or charged on this site except, when enabled, the feasibility study. Prices, lead times and terms are set in a written quote and contract.</p>
<h2>Liability</h2><p>The site is provided as is. We work to keep it accurate, but we are not liable for decisions made from it without a written agreement.</p>
<h2>Law</h2><p>These terms are governed by the laws of Mexico. Any dispute goes to the courts of Mexico City.</p>`;
  const es = `<h2>Uso de este sitio</h2><p>Este sitio describe a Sascab Microsystems, sus servicios y sus diseños de chips. Puedes leer, enlazar y compartir sus páginas. No copies los layouts, hojas de datos ni textos para uso comercial sin nuestro permiso por escrito.</p>
<h2>Cifras y estado</h2><p>Salvo que se indique, las cifras de los chips vienen de simulación, análisis de timing estático y sign-off de layout, no de silicio medido. Las hojas de datos son preliminares. Cada página de producto indica si el chip está en fabricación o solo tiene layout firmado.</p>
<h2>Sin afirmaciones de certificación</h2><p>Nuestros chips son componentes para evaluación, investigación e integración. No son dispositivos médicos certificados ni aviónica certificada. El fabricante del producto final es dueño de su aprobación regulatoria.</p>
<h2>Cotizaciones y pedidos</h2><p>En este sitio no se vende ni se cobra nada salvo, cuando se habilite, el estudio de factibilidad. Precios, tiempos de entrega y condiciones se fijan en una cotización y un contrato por escrito.</p>
<h2>Responsabilidad</h2><p>El sitio se ofrece tal cual. Procuramos que sea exacto, pero no respondemos por decisiones tomadas a partir de él sin un acuerdo por escrito.</p>
<h2>Ley aplicable</h2><p>Estos términos se rigen por las leyes de México. Cualquier controversia se resuelve ante los tribunales de la Ciudad de México.</p>`;
  const body = `<article class="section article"><div class="container prose"><h1>${L(lang, 'Terms of use', 'Términos de uso')}</h1>${L(lang, en, es)}</div></article>`;
  return page({ lang, key: 'terms', title: L(lang, 'Terms of use', 'Términos de uso'), description: L(lang, 'Terms of use of the Sascab Microsystems site.', 'Términos de uso del sitio de Sascab Microsystems.'), body });
}

function notFound() {
  const body = `<section class="section pagehead"><div class="container"><h1>Page not found</h1><p class="lead">The page moved or never existed. Página no encontrada.</p><div class="actions"><a class="btn" href="/">Home</a><a class="btn btn--quiet" href="/es/">Inicio en español</a></div></div></section>`;
  return page({ lang: 'en', key: 'home', title: 'Page not found', description: 'Page not found.', body }).replace(/<link rel="canonical"[^>]*>\n/, '').replace('<head>', '<head>\n<meta name="robots" content="noindex">');
}

export function extraPages(lang) {
  const out = [
    ['quote', quote(lang)], ['demo', demo(lang)], ['contact', contact(lang)], ['about', about(lang)],
    ['notes', notesIndex(lang)], ['privacy', privacy(lang)], ['terms', terms(lang)],
    ...notes.map((n) => [`notes/${n.slug}`, note(lang, n)]),
  ];
  if (lang === 'en') out.push(['404.html', notFound()]);
  return out;
}
