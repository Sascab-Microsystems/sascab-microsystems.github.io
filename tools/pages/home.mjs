// Home page: the design-house sales story in ten sections.
import { products, site, L, href, byId } from '../lib/data.mjs';
import { esc, page, ICON } from '../lib/html.mjs';
import { leadForm, waLink, callButton } from '../lib/forms.mjs';

const n = (x) => Number(x).toLocaleString('en-US');

function figures() {
  const clean = products.filter((p) => p.signoff.clean).length;
  const sdf = products.flatMap((p) => p.signoff.sdf);
  const sdfPass = sdf.filter((r) => /pass/i.test(r.result)).length;
  const proofs = products.reduce((a, p) => a + p.verification.proofs.length, 0);
  const pdks = new Set(products.map((p) => p.silicon.pdk)).size;
  return { total: products.length, clean, sdf: sdf.length, sdfPass, proofs, pdks };
}

const STEPS = (lang) => [
  [L(lang, 'Specification', 'Especificación'), L(lang, 'Pins, timing and power agreed before code.', 'Pines, timing y potencia acordados antes del código.')],
  [L(lang, 'RTL design', 'Diseño RTL'), L(lang, 'Verilog written against a golden model.', 'Verilog escrito contra un modelo de referencia.')],
  [L(lang, 'Verification', 'Verificación'), L(lang, 'Simulation and formal proofs on every block.', 'Simulación y pruebas formales en cada bloque.')],
  [L(lang, 'Physical design', 'Diseño físico'), L(lang, 'Placement and routing, metal by metal.', 'Colocación y ruteo, metal por metal.')],
  [L(lang, 'Sign-off', 'Sign-off'), L(lang, 'DRC, LVS and timing clean, down to the transistor.', 'DRC, LVS y timing limpios, hasta el transistor.')],
];

const FLOW = (lang) => [
  { id: 'spec', t: L(lang, 'Specification', 'Especificación'), tool: 'spec/', d: L(lang, 'Architecture, pinout, interfaces, cell budget and process, written down and agreed.', 'Arquitectura, pinout, interfaces, presupuesto de celdas y proceso, por escrito y acordados.'), checks: 'Interface table, register map, PDK choice', out: 'Specification document' },
  { id: 'rtl', t: L(lang, 'RTL and lint', 'RTL y lint'), tool: 'Verilator, Yosys', d: L(lang, 'Synthesizable Verilog with zero lint warnings before any test runs.', 'Verilog sintetizable con cero advertencias de lint antes de cualquier prueba.'), checks: 'Lint clean, no latches, synthesizable', out: 'RTL source' },
  { id: 'sim', t: L(lang, 'Simulation', 'Simulación'), tool: 'cocotb, Icarus', d: L(lang, 'Unit and system tests against a Python golden model, with random and corner-case stimulus.', 'Pruebas unitarias y de sistema contra un modelo dorado en Python, con estímulo aleatorio y de esquina.'), checks: 'Bit-exact against the model, functional coverage', out: 'Test reports' },
  { id: 'formal', t: L(lang, 'Formal proofs', 'Pruebas formales'), tool: 'SymbiYosys', d: L(lang, 'The safety properties that matter, proven for every input sequence, not sampled.', 'Las propiedades de seguridad que importan, probadas para toda secuencia de entrada, no muestreadas.'), checks: 'k-induction, unbounded where it holds', out: 'Proof logs' },
  { id: 'gds', t: L(lang, 'RTL to GDS', 'RTL a GDS'), tool: 'LibreLane, OpenROAD', d: L(lang, 'Synthesis, placement, clock tree and routing into a manufacturable layout.', 'Síntesis, colocación, árbol de reloj y ruteo hasta un layout fabricable.'), checks: 'DRC, LVS and antenna clean, precheck pass', out: 'GDS layout' },
  { id: 'signoff', t: L(lang, 'Sign-off', 'Sign-off'), tool: 'OpenSTA, Icarus + SDF', d: L(lang, 'Gate-level simulation with back-annotated delays and static timing across process, voltage and temperature corners.', 'Simulación a nivel compuerta con retardos anotados y timing estático en esquinas de proceso, voltaje y temperatura.'), checks: 'Positive setup and hold slack in every corner', out: 'Sign-off reports' },
];

function hero(lang) {
  const h = byId['SC-H01'];
  return `<section class="hero theme-dark" data-hero aria-labelledby="hero-title">
  <div class="hero__track">
    <div class="hero__pin">
      <div class="hero__visual">
        <img class="hero__poster" src="/assets/img/hero-chip.webp" width="1600" height="1000" alt="${L(lang, 'BioRLE-2 chip: package, die and metal layers lifted apart', 'Chip BioRLE-2: encapsulado, die y capas de metal separadas')}" fetchpriority="high" decoding="async">
        <canvas class="hero__canvas" data-hero-canvas aria-hidden="true"></canvas>
        <div class="hero__veil"></div>
      </div>
      <div class="container hero__copy">
        <h1 id="hero-title">${L(lang, 'From specification to <span class="nowrap">signed-off</span> silicon.', 'De la especificación al silicio firmado.')}</h1>
        <p class="lead">${L(lang, 'A fabless chip design house in Mexico City: RTL, verification and tapeout.', 'Casa de diseño de chips fabless en la Ciudad de México: RTL, verificación y tapeout.')}</p>
        <div class="actions">
          <a class="btn" href="#call">${L(lang, 'Book a free feasibility call', 'Agenda una llamada de factibilidad')}</a>
          <a class="btn btn--quiet" href="#divisions">${L(lang, 'See our 20 chips', 'Ver nuestros 20 chips')}</a>
        </div>
      </div>
      <p class="hero__caption">${L(lang, 'The die is the real layout of', 'El die es el layout real de')} <a class="link" href="${href(lang, 'product', h)}">BioRLE-2</a>, GF180MCU, <span class="mono">346.64 × 325.36 µm</span>. ${L(lang, 'In fabrication on Tiny Tapeout.', 'En fabricación en Tiny Tapeout.')}</p>
      <ol class="hero__steps" data-hero-steps>${STEPS(lang).map(([b, s], i) => `<li${i === 0 ? ' class="is-on"' : ''}><b>${b}</b>${s}</li>`).join('')}</ol>
    </div>
  </div>
</section>`;
}

function services(lang) {
  const items = [
    [L(lang, 'RTL design and verification', 'Diseño RTL y verificación'), L(lang, 'Verilog from your specification, proven with cocotb simulation and formal proofs.', 'Verilog desde tu especificación, probado con simulación cocotb y pruebas formales.'), L(lang, `From US$${n(site.pricing.engineeringWeekUSD)} per engineer-week or US$${n(site.pricing.engineeringMonthUSD)} per engineer-month, IVA included`, `Desde US$${n(site.pricing.engineeringWeekUSD)} por semana-ingeniero o US$${n(site.pricing.engineeringMonthUSD)} por mes-ingeniero, IVA incluido`)],
    [L(lang, 'RTL to GDS and tapeout', 'RTL a GDS y tapeout'), L(lang, 'Synthesis, layout and multi-corner sign-off, ready for a shuttle or a foundry run.', 'Síntesis, layout y sign-off multi-esquina, listo para un shuttle o una corrida en fundidora.'), 'SKY130 · GF180MCU · IHP SG13G2'],
    [L(lang, 'Chip design training', 'Capacitación en diseño de chips'), L(lang, 'Hands-on courses for teams starting their first ASIC, taught on the flow we use.', 'Cursos prácticos para equipos que empiezan su primer ASIC, sobre el flujo que usamos.'), L(lang, 'Open-source flow, your own design as the exercise', 'Flujo open source, tu propio diseño como ejercicio')],
  ];
  return `<section class="section" id="services" aria-labelledby="svc-title">
  <div class="container svc">
    <div class="svc__aside">
      <h2 id="svc-title">${L(lang, 'Three ways into silicon', 'Tres caminos al silicio')}</h2>
      <p class="note">${L(lang, 'FPGA prototyping is available when you need hardware on the bench before silicon.', 'Prototipado en FPGA disponible cuando necesitas hardware en el banco antes del silicio.')}</p>
    </div>
    <ul class="svc__list">${items.map(([t, d, s], i) => `
      <li class="svc__item" data-reveal style="--i:${i}"><h3>${t}</h3><div><p>${d}</p><span class="spec">${s.replace(/ · /g, ', ')}</span></div></li>`).join('')}
    </ul>
  </div>
</section>`;
}

function flowSvg(lang) {
  const st = FLOW(lang);
  const W = 640, bw = 184, bh = 64, gx = 44, gy = 56;
  const pos = st.map((_, i) => ({ x: (i % 3) * (bw + gx), y: Math.floor(i / 3) * (bh + gy + 30) + 10 }));
  const boxes = st.map((s, i) => {
    const { x, y } = pos[i];
    return `<g class="stage" role="button" tabindex="0" aria-pressed="${i === 0}" aria-controls="flow-panel" data-stage="${s.id}">
      <path class="face-top" d="M${x} ${y} l10 -10 h${bw} l-10 10 Z"/><path class="face-side" d="M${x + bw} ${y} l10 -10 v${bh} l-10 10 Z"/>
      <rect class="box" x="${x}" y="${y}" width="${bw}" height="${bh}"/>
      <text x="${x + 16}" y="${y + 27}">${esc(s.t)}</text><text class="tool" x="${x + 16}" y="${y + 47}">${esc(s.tool)}</text></g>`;
  }).join('');
  const wire = (a, b) => {
    const A = pos[a], B = pos[b];
    if (A.y === B.y) return `<path class="wire" d="M${A.x + bw} ${A.y + bh / 2} H${B.x}" marker-end="url(#arr)"/>`;
    return `<path class="wire" d="M${A.x + bw / 2} ${A.y + bh} V${A.y + bh + gy / 2 + 12} H${B.x + bw / 2} V${B.y - 10}" marker-end="url(#arr)"/>`;
  };
  const loop = `<path class="wire wire--loop" d="M${pos[2].x + bw + 10} ${pos[2].y + bh / 2} h18 V${pos[5].y + bh + 22} H${pos[1].x + bw / 2} V${pos[1].y + bh}" />`;
  return `<svg class="flow__svg" viewBox="-6 -16 ${W + 40} ${2 * (bh + gy + 30) + 10}" role="group" aria-label="${L(lang, 'Diagram of the Sascab design flow, six stages', 'Diagrama del flujo de diseño de Sascab, seis etapas')}">
    <defs><marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8Z" class="face-side"/></marker></defs>
    ${wire(0, 1)}${wire(1, 2)}${wire(2, 3)}${wire(3, 4)}${wire(4, 5)}${loop}${boxes}</svg>`;
}

function flow(lang) {
  const st = FLOW(lang);
  const s = st[0];
  return `<section class="section section--well" id="flow" aria-labelledby="flow-title">
  <div class="container">
    <div class="head"><h2 id="flow-title">${L(lang, 'Six gates before a chip ships', 'Seis compuertas antes de entregar un chip')}</h2><p>${L(lang, 'Every Sascab design passes the same gates. Select a stage to see what it proves.', 'Todo diseño de Sascab pasa las mismas compuertas. Elige una etapa para ver qué prueba.')}</p></div>
    <div class="flow" data-flow>
      <figure class="flow__figure">${flowSvg(lang)}<figcaption class="note">${L(lang, 'A failed gate sends the design back to RTL (dashed path).', 'Una compuerta fallida regresa el diseño a RTL (línea punteada).')}</figcaption></figure>
      <div class="flow__panel" id="flow-panel" aria-live="polite">
        <h3 data-f="t">${esc(s.t)}</h3><p data-f="d">${esc(s.d)}</p>
        <dl><dt>${L(lang, 'Tools', 'Herramientas')}</dt><dd data-f="tool">${esc(s.tool)}</dd><dt>${L(lang, 'Pass criteria', 'Criterio')}</dt><dd data-f="checks">${esc(s.checks)}</dd><dt>${L(lang, 'Output', 'Entregable')}</dt><dd data-f="out">${esc(s.out)}</dd></dl>
      </div>
    </div>
    <script type="application/json" data-flow-data>${JSON.stringify(st)}</script>
  </div>
</section>`;
}

function numbers(lang) {
  const f = figures();
  return `<section class="section theme-dark" id="numbers" aria-labelledby="num-title">
  <div class="container">
    <div class="head"><h2 id="num-title">${L(lang, 'Our catalog, measured by its sign-off', 'Nuestro catálogo, medido por su sign-off')}</h2></div>
    <dl class="stats">
      <div data-reveal><dt>${L(lang, 'chips with a hardened, signed-off GDS layout', 'chips con layout GDS endurecido y firmado')}</dt><dd>${f.clean}</dd></div>
      <div data-reveal style="--i:1"><dt>${L(lang, 'DRC, LVS and antenna violations across all of them', 'violaciones DRC, LVS y antena en todos ellos')}</dt><dd>0</dd></div>
      <div data-reveal style="--i:2"><dt>${L(lang, 'gate-level SDF simulation corners passed', 'esquinas de simulación SDF a nivel compuerta aprobadas')}</dt><dd>${f.sdfPass}<small>/${f.sdf}</small></dd></div>
      <div data-reveal style="--i:3"><dt>${L(lang, 'open process kits: SKY130, GF180MCU, IHP SG13G2', 'kits de proceso abiertos: SKY130, GF180MCU, IHP SG13G2')}</dt><dd>${f.pdks}</dd></div>
    </dl>
    <p class="note stats-source">${L(lang, 'From the sign-off reports of each chip (LibreLane, OpenSTA, Icarus). These are pre-silicon results; one chip, BioRLE-2, is in fabrication.', 'De los reportes de sign-off de cada chip (LibreLane, OpenSTA, Icarus). Son resultados pre-silicio; un chip, BioRLE-2, está en fabricación.')}</p>
  </div>
</section>`;
}

function cases(lang) {
  const h = byId['SC-H01'], a = byId['SC-A01'];
  return `<section class="section" id="cases" aria-labelledby="cases-title">
  <div class="container">
    <div class="head"><h2 id="cases-title">${L(lang, 'Two problems, solved in silicon', 'Dos problemas, resueltos en silicio')}</h2></div>
    <div class="cases">
      <article class="case">
        <figure class="case__media"><img src="/assets/gds/SC-H01/tex/composite.webp" alt="${L(lang, 'BioRLE-2 layout, all metal layers', 'Layout de BioRLE-2, todas las capas de metal')}" width="1600" height="1502" loading="lazy" decoding="async"><figcaption>BioRLE-2, GF180MCU</figcaption></figure>
        <div class="case__body">
          <h3>${L(lang, 'A Holter monitor that radios less', 'Un Holter que transmite menos')}</h3>
          <dl class="case__pr">
            <div><dt>${L(lang, 'Problem', 'Problema')}</dt><dd>${L(lang, 'In a wearable ECG, moving data costs more energy than measuring it.', 'En un ECG portátil, mover los datos cuesta más energía que medirlos.')}</dd></div>
            <div><dt>${L(lang, 'Solution', 'Solución')}</dt><dd>${L(lang, 'A lossless compressor between the front end and the radio, refined over six generations.', 'Un compresor sin pérdida entre el front end y el radio, refinado en seis generaciones.')}</dd></div>
          </dl>
          <div class="case__nums">
            <span><b>852</b>${L(lang, 'cells in BioRLE-1', 'celdas en BioRLE-1')}</span>
            <span><b>3.54×</b>${L(lang, 'BioRLE-2 on raw MIT-BIH', 'BioRLE-2 en MIT-BIH crudo')}</span>
            <span><b>48/48</b>${L(lang, 'records bit-exact, 8-channel BR6 RTL', 'registros bit a bit, RTL de BR6 de 8 canales')}</span>
          </div>
          <a class="link" href="${href(lang, 'product', h)}">${L(lang, 'Read the BioRLE story', 'Conoce la historia de BioRLE')}</a>
        </div>
      </article>
      <article class="case">
        <figure class="case__media"><img src="/assets/gds/SC-A01/tex/composite.webp" alt="${L(lang, 'FTS Sentinel layout, all metal layers', 'Layout de FTS Sentinel, todas las capas de metal')}" width="1134" height="1600" loading="lazy" decoding="async"><figcaption>FTS Sentinel, SKY130</figcaption></figure>
        <div class="case__body">
          <h3>${L(lang, 'A failsafe with no firmware to crash', 'Un failsafe sin firmware que falle')}</h3>
          <dl class="case__pr">
            <div><dt>${L(lang, 'Problem', 'Problema')}</dt><dd>${L(lang, 'Drone failsafes run on the same firmware they are meant to guard.', 'Los failsafes de drones corren en el mismo firmware que deben vigilar.')}</dd></div>
            <div><dt>${L(lang, 'Solution', 'Solución')}</dt><dd>${L(lang, 'A fixed-logic supervisor that cuts motors and fires the parachute on its own.', 'Un supervisor de lógica fija que corta motores y dispara el paracaídas por sí mismo.')}</dd></div>
          </dl>
          <div class="case__nums">
            <span><b>120 ns</b>${L(lang, 'e-stop to motor kill, simulated', 'e-stop a corte de motor, simulado')}</span>
            <span><b>${n(a.silicon.cells)}</b>${L(lang, 'standard cells', 'celdas estándar')}</span>
            <span><b>3</b>${L(lang, 'safety properties proven by k-induction', 'propiedades de seguridad probadas por k-inducción')}</span>
          </div>
          <a class="link" href="${href(lang, 'product', a)}">${L(lang, 'See FTS Sentinel', 'Ver FTS Sentinel')}</a>
        </div>
      </article>
    </div>
  </div>
</section>`;
}

function divisions(lang) {
  const card = (key, d, title, line) => {
    const ps = products.filter((p) => p.division === d).slice(0, 10);
    return `<a class="divcard" href="${href(lang, key)}"><span class="divcard__bg" aria-hidden="true">${ps.map((p) => `<img src="/assets/gds/${p.id}/tex/thumb.webp" alt="" loading="lazy" decoding="async" width="160" height="160">`).join('')}</span>
      <h3>${title}</h3><p>${line}</p><span class="link">${L(lang, 'Enter the showroom', 'Entrar a la sala')}</span></a>`;
  };
  return `<section class="section theme-dark" id="divisions" aria-labelledby="div-title">
  <div class="container">
    <div class="head"><h2 id="div-title">${L(lang, 'Twenty chips we designed to prove it', 'Veinte chips que diseñamos para demostrarlo')}</h2><p>${L(lang, 'Own-brand chips and licensable cores, each with its layout, datasheet and test record.', 'Chips de marca propia y núcleos licenciables, cada uno con su layout, hoja de datos y registro de pruebas.')}</p></div>
    <div class="divs">
      ${card('healthcare', 'Healthcare', L(lang, 'Healthcare', 'Salud'), L(lang, 'ECG, EEG, EMG, PPG and therapy safety, for OEM evaluation and research.', 'ECG, EEG, EMG, PPG y seguridad en terapia, para evaluación OEM e investigación.'))}
      ${card('aeronautics', 'Aeronautics', L(lang, 'Aeronautics', 'Aeronáutica'), L(lang, 'Avionics and drones: termination, timing, motor control and secure links.', 'Aviónica y drones: terminación de vuelo, tiempo, control de motores y enlaces seguros.'))}
    </div>
  </div>
</section>`;
}

function call(lang) {
  return `<section class="section" id="call" aria-labelledby="call-title">
  <div class="container hook">
    <div><h2 id="call-title">${L(lang, 'Free chip feasibility check in 15 minutes', 'Revisión de factibilidad gratis en 15 minutos')}</h2>
    <p>${L(lang, 'Tell us your idea. We tell you whether it fits in silicon, a rough cost range and a timeline.', 'Cuéntanos tu idea. Te decimos si cabe en silicio, un rango de costo y un calendario.')}</p></div>
    <div class="hook__side">
      ${callButton(lang)}
      ${waLink(lang, L(lang, 'Hello Sascab, I would like a 15-minute feasibility check.', 'Hola Sascab, quiero una revisión de factibilidad de 15 minutos.'))}
      <p class="note">${L(lang, 'A video call with an engineer. No slides, no commitment.', 'Una videollamada con un ingeniero. Sin diapositivas, sin compromiso.')}</p>
    </div>
  </div>
</section>`;
}

function study(lang) {
  const s = site.stripe;
  const price = s.feasibilityStudyPriceUSD
    ? `US$${n(s.feasibilityStudyPriceUSD)} <small>${L(lang, 'IVA included', 'IVA incluido')}</small>`
    : `<span class="fill" data-fill="price">${L(lang, 'Price to be confirmed', 'Precio por confirmar')}</span>`;
  const pay = s.feasibilityStudyLink
    ? `<a class="btn" href="${esc(s.feasibilityStudyLink)}" rel="noopener">${L(lang, 'Pay and book the study', 'Paga y agenda el estudio')}</a>`
    : `<a class="btn" href="${href(lang, 'contact')}?topic=feasibility-study">${L(lang, 'Request the study', 'Solicita el estudio')}</a>`;
  const items = [
    [L(lang, 'Specification', 'Especificación'), L(lang, 'Interfaces, performance targets and constraints, in writing.', 'Interfaces, metas de desempeño y restricciones, por escrito.')],
    [L(lang, 'Critical block in RTL', 'Bloque crítico en RTL'), L(lang, 'A working, simulated prototype of the riskiest part.', 'Un prototipo simulado y funcional de la parte más riesgosa.')],
    [L(lang, 'Architecture and estimate', 'Arquitectura y estimación'), L(lang, 'Proposed architecture with area, cost and schedule.', 'Arquitectura propuesta con área, costo y calendario.')],
    [L(lang, 'Project plan', 'Plan de proyecto'), L(lang, 'Milestones to tapeout, credited if you proceed.', 'Hitos hasta el tapeout, acreditado si continúas.')],
  ];
  return `<section class="section section--well" id="study" aria-labelledby="study-title">
  <div class="container offer">
    <div class="offer__price">
      <h2 id="study-title">${L(lang, 'Feasibility study, one to two weeks', 'Estudio de factibilidad, una a dos semanas')}</h2>
      <b>${price}</b>
      <p class="note">${L(lang, `Fixed price, 16% IVA included (about MXN ${n(s.feasibilityStudyPriceMXN)}). Paid by card through Stripe. Mexican invoice (CFDI) on request. Fully credited against the project if you continue.`, `Precio fijo con 16% de IVA incluido (unos MXN ${n(s.feasibilityStudyPriceMXN)}). Pago con tarjeta por Stripe. Factura (CFDI) a solicitud. Se acredita completo al proyecto si continúas.`)}</p>
      <div class="actions">${pay}</div>
    </div>
    <ol class="offer__list">${items.map(([b, s]) => `<li><div><b>${b}</b><span>${s}</span></div></li>`).join('')}</ol>
  </div>
</section>`;
}

function guide(lang) {
  return `<section class="section" id="guide" aria-labelledby="guide-title">
  <div class="container split">
    <div>
      <h3 id="guide-title">${L(lang, 'From idea to silicon, the guide', 'De la idea al silicio, la guía')}</h3>
      <p>${L(lang, 'Stages, typical costs, timelines and the mistakes that sink a first chip. Free, as a PDF.', 'Etapas, costos típicos, calendarios y los errores que hunden un primer chip. Gratis, en PDF.')}</p>
      ${leadForm(lang, 'guide', { button: L(lang, 'Send me the guide', 'Envíame la guía') })}
    </div>
    <div>
      <h3>${L(lang, 'Swap LinkedIn profiles', 'Intercambiemos perfiles de LinkedIn')}</h3>
      <p>${L(lang, 'Follow our company page, and leave yours so an engineer can connect.', 'Sigue nuestra página de empresa y deja la tuya para que un ingeniero te contacte.')}</p>
      ${leadForm(lang, 'linkedin', { button: L(lang, 'Connect with us', 'Conectemos'), linkedin: true })}
    </div>
  </div>
</section>`;
}

function contact(lang) {
  return `<section class="section theme-dark" id="contact" aria-labelledby="contact-title">
  <div class="container split">
    <div>
      <h2 id="contact-title">${L(lang, 'Tell us what you are building', 'Cuéntanos qué estás construyendo')}</h2>
      <p>${L(lang, 'Channel count, interfaces, power budget, volume and timeline help us answer in one reply.', 'Número de canales, interfaces, presupuesto de potencia, volumen y calendario nos ayudan a responder en un solo correo.')}</p>
      <p><a class="link" href="mailto:${site.email}">${site.email}</a></p>
    </div>
    <div>${leadForm(lang, 'contact', { button: L(lang, 'Send message', 'Enviar mensaje'), message: true, company: true })}</div>
  </div>
</section>`;
}

export function home(lang) {
  const body = [hero(lang), services(lang), flow(lang), numbers(lang), cases(lang), divisions(lang), call(lang), study(lang), guide(lang), contact(lang)].join('\n');
  return page({
    lang, key: 'home',
    title: L(lang, 'Sascab Microsystems, fabless chip design house', 'Sascab Microsystems, casa de diseño de chips fabless'),
    description: L(lang, 'Fabless chip design house in Mexico City: RTL design, verification, RTL to GDS and tapeout, and chip design training. Twenty signed-off chips for healthcare and aeronautics.', 'Casa de diseño de chips fabless en la Ciudad de México: diseño RTL, verificación, RTL a GDS, tapeout y capacitación. Veinte chips firmados para salud y aeronáutica.'),
    body,
    scripts: ['/assets/js/hero.js'],
    preload: ['<link rel="preload" href="/assets/img/hero-chip.webp" as="image" fetchpriority="high">'],
  });
}
