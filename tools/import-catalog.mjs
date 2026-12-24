// Import the Sascab product catalog from the private workspace into data/products.json.
// The workspace YAML files (catalog/products/SC-*.yaml) are the single source of every figure the
// site shows. Run again whenever the catalog changes:
//   node tools/import-catalog.mjs "<path to Silicon-Startup>"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ws = process.argv[2];
if (!ws) { console.error('usage: node tools/import-catalog.mjs <workspace>'); process.exit(1); }

const ids = [...Array.from({ length: 10 }, (_, i) => `SC-H${String(i + 1).padStart(2, '0')}`),
  ...Array.from({ length: 10 }, (_, i) => `SC-A${String(i + 1).padStart(2, '0')}`)];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const gdsIndex = JSON.parse(fs.readFileSync(path.join(root, 'assets/gds/index.json'), 'utf8'));

const products = ids.map((id) => {
  const y = YAML.parse(fs.readFileSync(path.join(ws, 'catalog/products', `${id}.yaml`), 'utf8'));
  const s = y.silicon || {};
  const so = y.signoff || {};
  const v = y.verification || {};
  const pdf = path.join(ws, 'phase3_go_to_market/marketing/datasheets', `${id}-datasheet.pdf`);
  const fabricated = id === 'SC-H01';
  return {
    id,
    slug: `${id.toLowerCase()}-${slug(y.name)}`,
    name: y.name,
    division: y.division,
    tagline: y.tagline,
    summary: y.summary,
    features: y.key_features || [],
    applications: y.applications || [],
    customers: y.target_customers || [],
    interfaces: y.interfaces || [],
    companions: y.companion_parts || [],
    replaces: y.replaces || '',
    limitations: y.limitations || [],
    regulatory: y.regulatory_note || '',
    fto: (y.ip_status || {}).fto || 'not screened',
    versions: y.versions || [],
    pinout: y.pinout || [],
    // Status label shown on the site. Only BioRLE-2 was sent to fabrication (Julio, 2026-12-24).
    status: fabricated ? 'In fabrication (Tiny Tapeout, GF180MCU)' : 'Verified RTL and signed-off GDS',
    statusNote: s.status || '',
    silicon: {
      process: s.process, pdk: s.pdk, tiles: s.tiny_tapeout_tiles, die_um: s.die_um,
      cells: s.standard_cells, utilization: s.utilization_pct, clock_mhz: s.clock_mhz,
      power_mw: s.power_mw_estimate, power_note: s.power_note, top: s.top_module,
    },
    signoff: {
      clean: so.drc_lvs_antenna_clean, corners: so.sta_corners,
      setup_ns: so.worst_setup_slack_ns, setup_corner: so.worst_setup_corner,
      hold_ns: so.worst_hold_slack_ns, hold_corner: so.worst_hold_corner,
      gl: so.gate_level_test, sdf: so.sdf_simulation || [],
    },
    verification: {
      lint: v.lint, simulation: v.simulation, formal: v.formal,
      suites: v.cocotb_suites || [], proofs: v.formal_proofs || [],
    },
    gds: gdsIndex[id] || null,
    datasheet: fs.existsSync(pdf) ? `/datasheets/${id}-datasheet.pdf` : null,
  };
});

// Copy the preliminary datasheet PDFs next to the pages that link them.
fs.mkdirSync(path.join(root, 'datasheets'), { recursive: true });
for (const id of ids) {
  const src = path.join(ws, 'phase3_go_to_market/marketing/datasheets', `${id}-datasheet.pdf`);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(root, 'datasheets', `${id}-datasheet.pdf`));
}

fs.mkdirSync(path.join(root, 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'data/products.json'), JSON.stringify(products, null, 1));
console.log(`imported ${products.length} products; datasheets: ${products.filter((p) => p.datasheet).length}`);
