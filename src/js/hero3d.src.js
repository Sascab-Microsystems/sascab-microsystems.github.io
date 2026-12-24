// Home hero: a QFN-packaged BioRLE-2 that comes apart as the visitor scrolls
// (package, die, metal layers, devices) while the five design-flow steps are narrated.
// Bundled with esbuild into assets/js/hero.js. Falls back to the poster image when WebGL,
// motion preferences or the device say so.
import {
  WebGLRenderer, CanvasTexture, Scene, PerspectiveCamera, Group, Mesh, BoxGeometry, PlaneGeometry, TubeGeometry,
  CatmullRomCurve3, Vector3, MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, TextureLoader,
  SRGBColorSpace, HemisphereLight, DirectionalLight, PMREMGenerator, Color, DoubleSide, ACESFilmicToneMapping,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const root = document.querySelector('[data-hero]');
const canvas = root && root.querySelector('[data-hero-canvas]');
const steps = root ? [...root.querySelectorAll('[data-hero-steps] li')] : [];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const seg = (p, a, b) => ease((p - a) / (b - a));

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// Narration only, for reduced motion or no WebGL: steps follow the scroll position.
function stepsOnly() {
  if (!root) return;
  const update = () => {
    const r = root.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    steps.forEach((li, i) => li.classList.toggle('is-on', i === Math.min(4, Math.floor(p * 5))));
  };
  addEventListener('scroll', update, { passive: true });
  update();
}

async function start() {
  const css = getComputedStyle(document.documentElement);
  const dpr = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.5 : 2);
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new HemisphereLight(0xf2ead8, 0x16191a, 0.35));
  const key = new DirectionalLight(0xfff1d6, 2.2); key.position.set(6, 12, 8); scene.add(key);
  const rim = new DirectionalLight(0xd3b871, 1.1); rim.position.set(-8, 4, -6); scene.add(rim);

  const camera = new PerspectiveCamera(30, 1, 0.1, 200);
  const chip = new Group();
  scene.add(chip);

  const loader = new TextureLoader();
  const tex = (name) => new Promise((res) => loader.load(`/assets/gds/SC-H01/tex1k/${name}.webp`, (t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(null)));

  // Package: QFN body (7 x 7 mm drawn at 1 unit per mm), exposed pad and 8 leads a side.
  const epoxy = new MeshPhysicalMaterial({ color: new Color('#0d0f10'), roughness: 0.78, metalness: 0.0, clearcoat: 0.18, clearcoatRoughness: 0.6, envMapIntensity: 0.35 });
  const gold = new MeshStandardMaterial({ color: new Color('#c8a85e'), roughness: 0.28, metalness: 1.0, transparent: true });
  const baseMat = epoxy.clone(); baseMat.transparent = true;
  const base = new Mesh(new BoxGeometry(7, 0.45, 7), baseMat); base.position.y = -0.225; chip.add(base);
  const lidMat = epoxy.clone(); lidMat.color = new Color('#0c0e0f'); lidMat.transparent = true;
  const mark = document.createElement('canvas'); mark.width = mark.height = 1024;
  const g2 = mark.getContext('2d'); g2.fillStyle = '#0c0e0f'; g2.fillRect(0, 0, 1024, 1024);
  g2.fillStyle = 'rgba(196,189,171,0.55)'; g2.font = '500 64px Hanken Grotesk, Arial'; g2.fillText('SASCAB', 120, 470);
  g2.font = '400 48px JetBrains Mono, monospace'; g2.fillText('BioRLE-2  GF180', 120, 560); g2.fillText('TT 7457', 120, 630);
  g2.beginPath(); g2.arc(140, 170, 26, 0, Math.PI * 2); g2.fill();
  const markTex = new CanvasTexture(mark); markTex.colorSpace = SRGBColorSpace; markTex.anisotropy = 8;
  const top = lidMat.clone(); top.map = markTex; top.color = new Color('#ffffff'); top.envMapIntensity = 0.25;
  const lid = new Mesh(new BoxGeometry(7, 0.8, 7), [lidMat, lidMat, top, lidMat, lidMat, lidMat]); lid.position.y = 0.4; chip.add(lid);
  const leads = new Group();
  for (let s = 0; s < 4; s++) for (let i = 0; i < 8; i++) {
    const m = new Mesh(new BoxGeometry(0.3, 0.12, 0.55), gold);
    const off = -2.45 + i * 0.7;
    const ang = (s * Math.PI) / 2;
    m.position.set(Math.cos(ang) * 3.3 - Math.sin(ang) * off, -0.4, Math.sin(ang) * 3.3 + Math.cos(ang) * off);
    m.rotation.y = -ang + Math.PI / 2;
    leads.add(m);
  }
  chip.add(leads);

  // Die and its layer stack, sized from the real layout (346.64 x 325.36 um), scaled to 3.6 units.
  const dieW = 3.6, dieD = 3.6 * (325.36 / 346.64);
  const die = new Group(); chip.add(die);
  const silicon = new MeshPhysicalMaterial({ color: new Color('#2a2f33'), roughness: 0.25, metalness: 0.6, iridescence: 0.6, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 520] });
  const slab = new Mesh(new BoxGeometry(dieW, 0.12, dieD), silicon); slab.position.y = 0.06; die.add(slab);

  const layerNames = ['comp', 'poly', 'met1', 'met2', 'met3', 'met4'];
  const textures = await Promise.all(layerNames.map(tex));
  const layers = textures.map((t, i) => {
    const mat = new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: DoubleSide, opacity: i < 2 ? 0.95 : 0.9 });
    const m = new Mesh(new PlaneGeometry(dieW, dieD), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.125 + i * 0.012;
    m.renderOrder = 2 + i;
    die.add(m);
    return m;
  });

  // Bond wires from the die edge to the leads.
  const wires = new Group();
  const wireMat = new MeshStandardMaterial({ color: new Color('#d3b871'), roughness: 0.3, metalness: 1, transparent: true });
  leads.children.forEach((l, i) => {
    if (i % 2) return;
    const end = l.position.clone(); end.y = 0.02;
    const startP = end.clone().multiplyScalar(0.5); startP.y = 0.14;
    startP.x = Math.max(-dieW / 2 + 0.1, Math.min(dieW / 2 - 0.1, startP.x));
    startP.z = Math.max(-dieD / 2 + 0.1, Math.min(dieD / 2 - 0.1, startP.z));
    const mid = startP.clone().lerp(end, 0.4); mid.y = 0.5;
    const g = new TubeGeometry(new CatmullRomCurve3([startP, mid, end]), 24, 0.012, 6, false);
    wires.add(new Mesh(g, wireMat));
  });
  chip.add(wires);

  const desktop = () => innerWidth > 960;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.setViewOffset(w, h, 0, desktop() ? h * 0.1 : 0, w, h);
    camera.updateProjectionMatrix();
  }

  function progress() {
    const r = root.getBoundingClientRect();
    if (desktop()) return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    const v = root.querySelector('.hero__visual').getBoundingClientRect();
    return Math.min(1, Math.max(0, (innerHeight - v.top) / (innerHeight + v.height)));
  }

  let last = -1, raf = 0;
  function frame() {
    raf = 0;
    const p = progress();
    if (Math.abs(p - last) < 0.0005) return;
    last = p;
    const lift = seg(p, 0.12, 0.32), rise = seg(p, 0.3, 0.52), split = seg(p, 0.5, 0.78), devices = seg(p, 0.78, 0.96);
    lid.position.y = 0.4 + lift * 4.2;
    lid.material.forEach((m) => { m.opacity = 1 - lift; });
    lid.visible = lift < 0.999;
    die.position.y = rise * 1.4;
    const away = seg(p, 0.46, 0.7);
    base.position.y = -0.225 - away * 2.2; leads.position.y = -away * 2.2;
    baseMat.opacity = 1 - away; gold.opacity = 1 - away;
    base.visible = leads.visible = away < 0.999;
    wireMat.opacity = 1 - rise;
    wires.visible = rise < 0.999;
    layers.forEach((m, i) => {
      m.position.y = 0.125 + i * 0.012 + split * (i * 0.62 + (i > 1 ? 0.25 : 0));
      m.material.opacity = (i < 2 ? 0.95 : 0.9) * (1 - devices * (i > 1 ? 0.75 : 0));
    });
    const focus = new Vector3(0, 0.3 + rise * 1.4 + split * 1.9 - devices * 1.2, 0);
    const dist = desktop() ? 31 - split * 3 : (innerWidth < 600 ? 44 : 36);
    const az = -0.78 + p * 0.3;
    camera.position.set(focus.x + Math.cos(az) * dist * 0.62, focus.y + dist * 0.78 - devices * 1.5, focus.z - Math.sin(az) * dist * 0.62);
    camera.lookAt(focus);
    chip.position.set(desktop() ? 3.6 : 0, 0, desktop() ? -1.2 : 0);
    renderer.render(scene, camera);
    steps.forEach((li, i) => li.classList.toggle('is-on', i === Math.min(4, Math.floor(p * 5.0001))));
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };

  resize();
  addEventListener('resize', () => { resize(); last = -1; ask(); });
  addEventListener('scroll', ask, { passive: true });
  frame();
  root.classList.add('is-3d');
  window.__heroReady = true;
}

export function boot() {
  if (!root || !canvas) return;
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory && navigator.deviceMemory <= 2);
  if (reduce.matches || !webglOK() || lowEnd) stepsOnly();
  else start().catch(() => stepsOnly());
}
