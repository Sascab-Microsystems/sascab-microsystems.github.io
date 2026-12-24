// Lead magnet: "From idea to silicon", a short guide rendered to PDF with the site's type and colors.
//   node tools/guide.mjs   (needs the static server on :4173 for fonts)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { ROOT, products, site } from './lib/data.mjs';

const n = (x) => Number(x).toLocaleString('en-US');
const sdf = products.flatMap((p) => p.signoff.sdf);
const cellsMin = Math.min(...products.map((p) => p.silicon.cells));
const cellsMax = Math.max(...products.map((p) => p.silicon.cells));

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>From idea to silicon</title>
<link rel="stylesheet" href="http://localhost:4173/assets/css/tokens.css">
<style>
@font-face { font-family: "Newsreader"; src: url("http://localhost:4173/assets/fonts/newsreader-latin-opsz-normal.woff2") format("woff2"); font-weight: 200 800; }
@font-face { font-family: "Hanken Grotesk"; src: url("http://localhost:4173/assets/fonts/hanken-grotesk-latin-wght-normal.woff2") format("woff2"); font-weight: 100 900; }
@font-face { font-family: "JetBrains Mono"; src: url("http://localhost:4173/assets/fonts/jetbrains-mono-latin-wght-normal.woff2") format("woff2"); font-weight: 100 800; }
@page { size: Letter; margin: 0.8in 0.85in; }
body { margin: 0; font: 400 10.5pt/1.55 var(--font-body); color: var(--brand-ink); }
h1, h2 { font-family: var(--font-display); font-weight: 300; letter-spacing: -0.02em; }
h1 { font-size: 40pt; line-height: 1.02; margin: 0 0 14pt; }
h2 { font-size: 20pt; margin: 22pt 0 6pt; break-after: avoid; }
h3 { font-size: 11pt; margin: 12pt 0 2pt; }
p, li { max-width: 62ch; color: oklch(30% 0.008 220); }
.cover { height: 9in; display: grid; align-content: space-between; break-after: page; }
.cover .sub { font-size: 14pt; color: oklch(36% 0.008 220); max-width: 40ch; }
.mark { display: flex; gap: 10pt; align-items: center; font-family: var(--font-display); font-size: 16pt; }
.mark b { width: 22pt; height: 22pt; border-radius: 50%; background: var(--brand-gold-deep); display: inline-block; }
.mono { font-family: var(--font-mono); font-size: 9pt; }
table { border-collapse: collapse; width: 100%; margin-top: 6pt; font-size: 9.5pt; }
th, td { text-align: left; padding: 5pt 6pt; border-bottom: 0.5pt solid var(--brand-line); vertical-align: top; }
th { font-weight: 600; }
.gate { display: grid; grid-template-columns: 26pt 1fr; gap: 8pt; padding: 7pt 0; border-top: 0.5pt solid var(--brand-line); break-inside: avoid; }
.gate span { font-family: var(--font-mono); color: var(--brand-gold-deep); }
.box { margin-top: 14pt; padding: 10pt 12pt; border-left: 2pt solid var(--brand-gold-deep); background: var(--brand-row); break-inside: avoid; }
.foot { margin-top: 24pt; font-size: 8.5pt; color: var(--brand-muted); }
</style></head><body>
<section class="cover">
  <div class="mark"><b></b>Sascab Microsystems</div>
  <div><h1>From idea to silicon</h1><p class="sub">A practical guide for product teams who are thinking about their first custom chip: what happens, in what order, and what to decide before anyone writes code.</p></div>
  <p class="mono">Version 1.0, December 2026. ${site.origin.replace('https://', '')}</p>
</section>

<h2>1. Do you need a chip at all?</h2>
<p>A custom digital chip makes sense when a function runs all the time, has to be cheap per unit or low in power, must not depend on firmware, or has to behave the same way every time for a safety or audit reason. If the function changes often, a microcontroller or an FPGA is usually the better first answer.</p>
<h3>Good signs</h3>
<ul><li>The same block of logic would run in thousands of units for years.</li><li>Firmware owns a safety limit you would rather lock in hardware.</li><li>The radio, flash or battery budget is dominated by data the device could reduce first.</li><li>An FPGA already proves the function, and its cost or power is now the problem.</li></ul>
<h3>Warning signs</h3>
<ul><li>The specification is still moving every week.</li><li>The volume is a few hundred units in total.</li><li>The value is in analog performance that a digital flow cannot give.</li></ul>

<h2>2. The specification comes first</h2>
<p>Most schedule slips in chip projects start with a specification that was never written down. Before RTL, agree on:</p>
<table><tr><th>Item</th><th>What to fix</th></tr>
<tr><td>Interfaces</td><td>Every pin, its direction, protocol, voltage and timing, and which device sits on the other side.</td></tr>
<tr><td>Function</td><td>A reference model in software that produces the exact expected output for a given input. It becomes the judge of every test.</td></tr>
<tr><td>Clock and throughput</td><td>Clock frequency, data rate, latency limits.</td></tr>
<tr><td>Power</td><td>A budget per mode, and how the host will put the chip to sleep.</td></tr>
<tr><td>Process</td><td>Which foundry process, and why (cost, availability, voltage, area).</td></tr>
<tr><td>Failure behaviour</td><td>What the chip must do on a bad input, a lost clock or a reset in the middle of work.</td></tr></table>

<h2>3. The six gates before a chip ships</h2>
<p>Every chip we design passes the same gates, in order. A gate that fails sends the design back, not forward.</p>
<div class="gate"><span>01</span><div><b>Specification.</b> Architecture, pinout, interfaces, cell budget and process, written and agreed.</div></div>
<div class="gate"><span>02</span><div><b>RTL and lint.</b> Synthesizable Verilog with zero lint warnings (Verilator, Yosys) before any test runs.</div></div>
<div class="gate"><span>03</span><div><b>Simulation.</b> Unit and system tests against the reference model (cocotb, Icarus Verilog), with random and corner-case stimulus.</div></div>
<div class="gate"><span>04</span><div><b>Formal proofs.</b> The safety properties that matter, proven for every input sequence (SymbiYosys), not sampled.</div></div>
<div class="gate"><span>05</span><div><b>RTL to GDS.</b> Synthesis, placement, clock tree and routing into a layout that passes DRC, LVS and antenna checks (LibreLane, OpenROAD).</div></div>
<div class="gate"><span>06</span><div><b>Sign-off.</b> Gate-level simulation with back-annotated delays and static timing across process, voltage and temperature corners (OpenSTA).</div></div>
<div class="box">Our own record so far: ${products.length} chip designs through these gates, ${products.filter((p) => p.signoff.clean).length} with clean DRC, LVS and antenna checks, and ${sdf.filter((r) => /pass/i.test(r.result)).length} of ${sdf.length} gate-level simulations with back-annotated delays passing. The designs range from ${n(cellsMin)} to ${n(cellsMax)} standard cells. These figures come from simulation and sign-off, not from measured silicon.</div>

<h2>4. Choosing a process</h2>
<p>Open process kits let a small team reach silicon through shared shuttles, where many designs share one wafer. We design for three:</p>
<table><tr><th>Process</th><th>Node</th><th>When it fits</th></tr>
<tr><td>SkyWater SKY130</td><td>130 nm</td><td>The best-known open process, with a wide base of tools and examples.</td></tr>
<tr><td>GlobalFoundries GF180MCU</td><td>180 nm</td><td>Higher operating voltages and robust logic; our BioRLE-2 is in fabrication on it.</td></tr>
<tr><td>IHP SG13G2</td><td>130 nm</td><td>A European SiGe BiCMOS process with an open kit; good for larger digital blocks.</td></tr></table>

<h2>5. What drives cost and time</h2>
<ul><li><b>Area.</b> Silicon is priced by area; every unnecessary feature costs money on every wafer.</li><li><b>Verification depth.</b> Most of the engineering hours go to proving the design, not writing it. Skipping this is the expensive kind of saving.</li><li><b>Shuttle schedule.</b> Shared shuttles run on fixed dates; missing one adds months.</li><li><b>Package and test.</b> Packaging, test programs and qualification add cost after the wafer.</li><li><b>Volume.</b> Unit price falls with volume; ask for prices at the quantity you will really buy.</li></ul>
<p>We give prices in a written quote for your case, not in a guide, because the numbers depend on all of the above.</p>

<h2>6. A checklist before you call anyone</h2>
<ul><li>A one-page description of what the chip does and what it connects to.</li><li>The data the chip will see, ideally real recordings.</li><li>A rough volume per year and the year you need it.</li><li>The certification your end product needs, and who in your team owns it. A chip is a component; the device maker owns the regulatory approval.</li><li>What you would do with an FPGA prototype first.</li></ul>
<div class="box">Sascab Microsystems is a fabless chip design house in Mexico City. We offer RTL design and verification, RTL to GDS and tapeout, and chip design training. Book a free 15-minute feasibility call at ${site.origin.replace('https://', '')}, or write to ${site.email}.</div>
<p class="foot">© 2026 Sascab Microsystems. You may share this guide unchanged. Tool and process names belong to their owners.</p>
</body></html>`;

const dir = path.join(ROOT, 'downloads');
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'networkidle' });
await page.pdf({ path: path.join(dir, 'from-idea-to-silicon.pdf'), format: 'Letter', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log('wrote downloads/from-idea-to-silicon.pdf', fs.statSync(path.join(dir, 'from-idea-to-silicon.pdf')).size, 'bytes');
