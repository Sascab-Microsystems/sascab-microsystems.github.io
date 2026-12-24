// Lead magnet: "From idea to silicon", a short guide rendered to PDF with the site's type and colors.
//   node tools/guide.mjs   (needs the static server on :4173 for fonts)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { ROOT, products, site } from './lib/data.mjs';
import { emblem } from './lib/html.mjs';

const b64 = (rel) => fs.readFileSync(path.join(ROOT, rel)).toString('base64');
const font = (rel) => `url(data:font/woff2;base64,${b64(rel)}) format("woff2")`;
const cover = `data:image/jpeg;base64,${b64('assets/gds/SC-H01/tex/card.jpg')}`;
const tokens = fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8');
const pr = site.pricing;

const n = (x) => Number(x).toLocaleString('en-US');
const sdf = products.flatMap((p) => p.signoff.sdf);
const cellsMin = Math.min(...products.map((p) => p.silicon.cells));
const cellsMax = Math.max(...products.map((p) => p.silicon.cells));

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>From idea to silicon</title>
<style>${tokens}</style>
<style>
@font-face { font-family: "Newsreader"; src: ${font('assets/fonts/newsreader-latin-opsz-normal.woff2')}; font-weight: 200 800; }
@font-face { font-family: "Hanken Grotesk"; src: ${font('assets/fonts/hanken-grotesk-latin-wght-normal.woff2')}; font-weight: 100 900; }
@font-face { font-family: "JetBrains Mono"; src: ${font('assets/fonts/jetbrains-mono-latin-wght-normal.woff2')}; font-weight: 100 800; }
@page { size: Letter; margin: 0.75in 0.85in 0.85in; }
body { margin: 0; font: 400 10.5pt/1.55 var(--font-body); color: var(--brand-ink); }
h1, h2 { font-family: var(--font-display); font-weight: 300; letter-spacing: -0.02em; }
h1 { font-size: 40pt; line-height: 1.02; margin: 0 0 14pt; }
h2 { font-size: 20pt; margin: 22pt 0 6pt; break-after: avoid; }
h3 { font-size: 11pt; margin: 12pt 0 2pt; }
p, li { max-width: 62ch; color: oklch(30% 0.008 220); }
.cover { height: 9.2in; display: grid; grid-template-rows: auto 4.6in auto 1fr auto; gap: 14pt; break-after: page; }
.cover figure { margin: 0; height: 4.6in; display: grid; place-items: center; background: var(--brand-ink); border-radius: 2pt; overflow: hidden; }
.cover figure img { width: 100%; height: 100%; object-fit: contain; }
.cover figcaption { font-size: 8.5pt; color: var(--brand-muted); margin-top: 4pt; }
.cover .sub { font-size: 14pt; color: oklch(36% 0.008 220); max-width: 40ch; }
.mark { display: flex; gap: 10pt; align-items: center; font-family: var(--font-display); font-size: 16pt; }
.mark svg { width: 26pt; height: 26pt; }
.mark .emblem__shape { fill: var(--brand-gold-deep); }
.mark .emblem__s { fill: var(--brand-bone); }
.mono { font-family: var(--font-mono); font-size: 9pt; }
table { border-collapse: collapse; width: 100%; margin-top: 6pt; font-size: 9.5pt; break-inside: avoid; }
td.nw, th.nw { white-space: nowrap; }
h2 + p, h2 + table { break-before: avoid; }
section.keep { break-inside: avoid; }
th, td { text-align: left; padding: 5pt 6pt; border-bottom: 0.5pt solid var(--brand-line); vertical-align: top; }
th { font-weight: 600; }
.gate { display: grid; grid-template-columns: 26pt 1fr; gap: 8pt; padding: 7pt 0; border-top: 0.5pt solid var(--brand-line); break-inside: avoid; }
.gate span { font-family: var(--font-mono); color: var(--brand-gold-deep); }
.box { margin-top: 14pt; padding: 10pt 12pt; border-left: 2pt solid var(--brand-gold-deep); background: var(--brand-row); break-inside: avoid; }
.foot { margin-top: 24pt; font-size: 8.5pt; color: var(--brand-muted); }
</style></head><body>
<section class="cover">
  <div class="mark">${emblem('emblem')}Sascab Microsystems</div>
  <figure><img src="${cover}" alt=""></figure>
  <p class="mono" style="margin:0;color:var(--brand-muted)">The signed-off layout of BioRLE-2, GlobalFoundries GF180MCU, 346.64 x 325.36 µm, in fabrication on Tiny Tapeout.</p>
  <div><h1>From idea to silicon</h1><p class="sub">A practical guide for product teams who are thinking about their first custom chip: what happens, in what order, and what to decide before anyone writes code.</p></div>
  <p class="mono">Version 1.1, December 2026. ${site.origin.replace('https://', '')}</p>
</section>

<h2>1. Do you need a chip at all?</h2>
<p>A custom digital chip makes sense when a function runs all the time, has to be cheap per unit or low in power, must not depend on firmware, or has to behave the same way every time for a safety or audit reason. If the function changes often, a microcontroller or an FPGA is usually the better first answer.</p>
<h3>Good signs</h3>
<ul><li>The same block of logic would run in thousands of units for years.</li><li>Firmware owns a safety limit you would rather lock in hardware.</li><li>The radio, flash or battery budget is dominated by data the device could reduce first.</li><li>An FPGA already proves the function, and its cost or power is now the problem.</li></ul>
<h3>Warning signs</h3>
<ul><li>The specification is still moving every week.</li><li>The volume is a few hundred units in total.</li><li>The value is in analog performance that a digital flow cannot give.</li></ul>

<section class="keep"><h2>2. The specification comes first</h2>
<p>Most schedule slips in chip projects start with a specification that was never written down. Before RTL, agree on:</p>
<table><tr><th>Item</th><th>What to fix</th></tr>
<tr><td>Interfaces</td><td>Every pin, its direction, protocol, voltage and timing, and which device sits on the other side.</td></tr>
<tr><td>Function</td><td>A reference model in software that produces the exact expected output for a given input. It becomes the judge of every test.</td></tr>
<tr><td>Clock and throughput</td><td>Clock frequency, data rate, latency limits.</td></tr>
<tr><td>Power</td><td>A budget per mode, and how the host will put the chip to sleep.</td></tr>
<tr><td>Process</td><td>Which foundry process, and why (cost, availability, voltage, area).</td></tr>
<tr><td>Failure behavior</td><td>What the chip must do on a bad input, a lost clock or a reset in the middle of work.</td></tr></table></section>

<h2>3. The six gates before a chip ships</h2>
<p>Every chip we design passes the same gates, in order. A gate that fails sends the design back, not forward.</p>
<div class="gate"><span>01</span><div><b>Specification.</b> Architecture, pinout, interfaces, cell budget and process, written and agreed.</div></div>
<div class="gate"><span>02</span><div><b>RTL and lint.</b> Synthesizable Verilog with zero lint warnings (Verilator, Yosys) before any test runs.</div></div>
<div class="gate"><span>03</span><div><b>Simulation.</b> Unit and system tests against the reference model (cocotb, Icarus Verilog), with random and corner-case stimulus.</div></div>
<div class="gate"><span>04</span><div><b>Formal proofs.</b> The safety properties that matter, proven for every input sequence (SymbiYosys), not sampled.</div></div>
<div class="gate"><span>05</span><div><b>RTL to GDS.</b> Synthesis, placement, clock tree and routing into a layout that passes DRC, LVS and antenna checks (LibreLane, OpenROAD).</div></div>
<div class="gate"><span>06</span><div><b>Sign-off.</b> Gate-level simulation with back-annotated delays and static timing across process, voltage and temperature corners (OpenSTA).</div></div>
<div class="box">Our own record so far: ${products.length} chip designs through these gates, ${products.filter((p) => p.signoff.clean).length} with clean DRC, LVS and antenna checks, and ${sdf.filter((r) => /pass/i.test(r.result)).length} of ${sdf.length} gate-level simulations with back-annotated delays passing. The designs range from ${n(cellsMin)} to ${n(cellsMax)} standard cells. These figures come from simulation and sign-off, not from measured silicon.</div>

<section class="keep"><h2>4. Choosing a process</h2>
<p>Open process kits let a small team reach silicon through shared shuttles, where many designs share one wafer. We design for three:</p>
<table><tr><th>Process</th><th class="nw">Node</th><th>When it fits</th></tr>
<tr><td>SkyWater SKY130</td><td class="nw">130 nm</td><td>The best-known open process, with a wide base of tools and examples.</td></tr>
<tr><td>GlobalFoundries GF180MCU</td><td class="nw">180 nm</td><td>Higher operating voltages and robust logic; our BioRLE-2 is in fabrication on it.</td></tr>
<tr><td>IHP SG13G2</td><td class="nw">130 nm</td><td>A European SiGe BiCMOS process with an open kit; good for larger digital blocks.</td></tr></table></section>

<h2>5. What drives cost and time</h2>
<ul><li><b>Area.</b> Silicon is priced by area; every unnecessary feature costs money on every wafer.</li><li><b>Verification depth.</b> Most of the engineering hours go to proving the design, not writing it. Skipping this is the expensive kind of saving.</li><li><b>Shuttle schedule.</b> Shared shuttles run on fixed dates; missing one adds months.</li><li><b>Package and test.</b> Packaging, test programs and qualification add cost after the wafer.</li><li><b>Volume.</b> Unit price falls with volume; ask for prices at the quantity you will really buy.</li></ul>
<p>Because chip prices depend on all of the above, we confirm them in a written quote for your case.</p>

<section class="keep"><h2>6. A checklist before you call anyone</h2>
<ul><li>A one-page description of what the chip does and what it connects to.</li><li>The data the chip will see, ideally real recordings.</li><li>A rough volume per year and the year you need it.</li><li>The certification your end product needs, and who in your team owns it. A chip is a component; the device maker owns the regulatory approval.</li><li>What you would do with an FPGA prototype first.</li></ul></section>
<section class="keep"><h2>7. How a project with us runs</h2>
<table><tr><th>Step</th><th>What you get</th><th class="nw">Price, IVA included</th></tr>
<tr><td>Feasibility call</td><td>15 minutes with an engineer: does it fit in silicon, a rough cost range and a timeline.</td><td class="nw">Free</td></tr>
<tr><td>Feasibility study</td><td>One to two weeks: written specification, the riskiest block in simulated RTL, architecture with area, cost and schedule, and a project plan. Credited in full if you continue.</td><td class="nw">US$${n(site.stripe.feasibilityStudyPriceUSD)}</td></tr>
<tr><td>Design and verification</td><td>RTL, testbenches, formal proofs and sign-off by an engineer working on your chip.</td><td class="nw">From US$${n(pr.engineeringWeekUSD)} per engineer-week</td></tr>
<tr><td>Tapeout</td><td>Layout, multi-corner sign-off and submission to a shuttle or a foundry run.</td><td class="nw">Written quote</td></tr></table>
<p style="font-size:9pt;color:var(--brand-muted)">Prices in US dollars with 16% IVA (Mexican VAT) included. The feasibility study is about MXN ${n(site.stripe.feasibilityStudyPriceMXN)} with IVA.</p></section>
<div class="box">Sascab Microsystems is a fabless chip design house in Mexico City. We offer RTL design and verification, RTL to GDS and tapeout, and chip design training. Book a free 15-minute feasibility call at ${site.origin.replace('https://', '')}, or write to ${site.email}.</div>
<p class="foot">© 2026 Sascab Microsystems. You may share this guide unchanged. Tool and process names belong to their owners.</p>
</body></html>`;

const dir = path.join(ROOT, 'downloads');
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'networkidle' });
await page.pdf({
  path: path.join(dir, 'from-idea-to-silicon.pdf'), format: 'Letter', printBackground: true, preferCSSPageSize: true,
  displayHeaderFooter: true, headerTemplate: '<span></span>',
  footerTemplate: '<div style="width:100%;font:8px Arial,sans-serif;color:#7a8085;padding:0 0.85in;display:flex;justify-content:space-between"><span>Sascab Microsystems. From idea to silicon</span><span class="pageNumber"></span></div>',
});
await browser.close();
console.log('wrote downloads/from-idea-to-silicon.pdf', fs.statSync(path.join(dir, 'from-idea-to-silicon.pdf')).size, 'bytes');
