// Chip teardown and 3D layer stack, shared by every product page and layout viewer.
// Builds a QFN package around the real die, then lifts the lid and spreads the GDS layers
// (one texture per layer, exported by tools/gds_export.py) along the vertical axis.
// One state object drives the scene and the readout panel, so what you read is what you see.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

// opts: { manifest, base: '/assets/gds/<ID>/', package: bool, onState(state) }
export async function mountChip3D(host, opts) {
  const { manifest, base } = opts;
  const withPackage = opts.package !== false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [wUm, hUm] = manifest.die_um;
  const k = 10 / Math.max(wUm, hUm);
  const W = wUm * k, H = hUm * k;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
  camera.position.set(14, 15, 18);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 6;
  controls.maxDistance = 60;
  controls.target.set(0, 2, 0);
  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x1a1d1e, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(8, 16, 6);
  scene.add(key);

  const loader = new THREE.TextureLoader();
  const load = (url) => new Promise((res) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(null)));

  const chip = new THREE.Group();
  scene.add(chip);

  // Package: base, leads, lid with a laser mark.
  const pkg = { base: null, lid: null, leads: null };
  const pad = 2.2;
  const PW = W + pad * 2, PH = H + pad * 2;
  if (withPackage) {
    const epoxy = new THREE.MeshPhysicalMaterial({ color: 0x2a2b2a, roughness: 0.72, clearcoat: 0.2, envMapIntensity: 0.35 });
    pkg.base = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.5, PH), epoxy);
    pkg.base.position.y = -0.25;
    chip.add(pkg.base);
    const gold = new THREE.MeshStandardMaterial({ color: 0xc9a65a, metalness: 1, roughness: 0.32 });
    pkg.leads = new THREE.Group();
    const per = 8;
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < per; i++) {
        const along = (i - (per - 1) / 2) / per;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.9), gold);
        const horiz = side % 2 === 0;
        const L = horiz ? PW : PH;
        const o = (side < 2 ? 1 : -1) * ((horiz ? PH : PW) / 2 + 0.3);
        if (horiz) { m.position.set(along * L * 0.9, -0.44, o); }
        else { m.rotation.y = Math.PI / 2; m.position.set(o, -0.44, along * L * 0.9); }
        pkg.leads.add(m);
      }
    }
    chip.add(pkg.leads);
    const mark = document.createElement('canvas');
    mark.width = 1024; mark.height = Math.round(1024 * PH / PW);
    const g = mark.getContext('2d');
    g.fillStyle = '#2b2c2b'; g.fillRect(0, 0, mark.width, mark.height);
    g.fillStyle = '#b9b2a1';
    g.font = '600 92px "Hanken Grotesk", sans-serif';
    g.fillText('SASCAB', 90, mark.height * 0.42);
    g.font = '64px "JetBrains Mono", monospace';
    g.fillText(`${manifest.id}`, 90, mark.height * 0.42 + 100);
    g.beginPath(); g.arc(80, 80, 26, 0, Math.PI * 2); g.fill();
    const markTex = new THREE.CanvasTexture(mark);
    markTex.colorSpace = THREE.SRGBColorSpace;
    const lidMats = Array.from({ length: 6 }, () => epoxy.clone());
    lidMats[2] = new THREE.MeshPhysicalMaterial({ map: markTex, roughness: 0.75, envMapIntensity: 0.35 });
    pkg.lid = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.8, PH), lidMats);
    pkg.lid.position.y = 0.4;
    chip.add(pkg.lid);
  }

  // Die: silicon slab plus one textured plane per GDS layer.
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.18, H), new THREE.MeshPhysicalMaterial({ color: 0x3b3346, metalness: 0.6, roughness: 0.25, iridescence: 0.6, envMapIntensity: 0.8 }));
  slab.position.y = 0.09;
  chip.add(slab);
  const layers = manifest.layers.filter((l) => l.kind !== 'via' || manifest.layers.length < 10);
  const planes = [];
  const texs = await Promise.all(layers.map((l) => load(`${base}tex/${l.id}.webp`)));
  layers.forEach((l, i) => {
    const t = texs[i];
    if (!t) return;
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 1 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = i + 1;
    chip.add(m);
    planes.push({ layer: l, mesh: m, index: planes.length });
  });

  const state = { open: 0, target: 0, focus: -1, touring: false, layers: planes.map((p) => p.layer) };
  const emit = () => opts.onState && opts.onState({ ...state, current: planes[state.focus]?.layer || null });

  function place() {
    const o = ease(clamp(state.open));
    const lift = withPackage ? clamp(o / 0.35) : 1;
    const spread = withPackage ? clamp((o - 0.3) / 0.7) : o;
    if (pkg.lid) {
      pkg.lid.position.y = 0.4 + ease(lift) * 9;
      pkg.lid.material.forEach?.((m) => { m.transparent = true; m.opacity = 1 - clamp((lift - 0.6) / 0.4); });
      pkg.lid.visible = lift < 0.999;
    }
    const gap = 0.05 + spread * 0.75;
    planes.forEach((p, i) => {
      p.mesh.position.y = 0.19 + i * gap;
      const f = state.focus;
      p.mesh.material.opacity = f < 0 ? 1 : i === f ? 1 : 0.12;
      p.mesh.visible = (withPackage ? lift > 0.5 || i === 0 : true);
    });
    controls.target.y = 0.2 + (planes.length * gap) / 2;
  }

  let w = 0, h = 0;
  function size() {
    const r = host.getBoundingClientRect();
    if (r.width === w && r.height === h) return;
    w = r.width; h = r.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(size);
  ro.observe(host);

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(host);

  let tour = null;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    size();
    if (tour) tour(now);
    const d = state.target - state.open;
    state.open += reduce ? d : d * 0.08;
    place();
    controls.update();
    renderer.render(scene, camera);
  }
  let raf = requestAnimationFrame(frame);

  const api = {
    state,
    setOpen(v) { state.target = clamp(v); emit(); },
    focus(i) { state.focus = i === state.focus ? -1 : i; emit(); },
    stopTour() { tour = null; state.touring = false; emit(); },
    tour() {
      state.touring = true; state.focus = -1; state.target = 0; state.open = 0;
      const t0 = performance.now();
      const per = 1400;
      tour = (now) => {
        const s = now - t0;
        if (s < 2600) { state.target = s / 2600; return; }
        const i = Math.floor((s - 2600) / per);
        if (i < planes.length) { if (state.focus !== i) { state.focus = i; emit(); } return; }
        state.focus = -1; state.target = 1; api.stopTour();
      };
      emit();
    },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); },
  };
  place();
  emit();
  return api;
}

// Wire a [data-teardown] block: lazy-load on request, build controls, keep the readout live.
export async function mountTeardown(root) {
  const id = root.dataset.teardown;
  const stage = root.querySelector('[data-stage]');
  const base = `/assets/gds/${id}/`;
  const manifest = await fetch(`${base}manifest.json`).then((r) => r.json());
  const out = root.querySelector('[data-readout]');
  const list = root.querySelector('[data-layers]');
  const slider = root.querySelector('[data-open]');
  const tourBtn = root.querySelector('[data-tour]');
  const n = (x) => Number(x).toLocaleString('en-US');
  let api;
  const render = (s) => {
    const l = s.current;
    out.innerHTML = l
      ? `<b>${l.label}</b><span>GDS ${l.gds[0]}/${l.gds[1]}</span><span>${n(l.rects + l.polys)} ${root.dataset.shapes}</span>`
      : `<b>${root.dataset.all}</b><span>${n(manifest.layers.reduce((a, x) => a + x.rects + x.polys, 0))} ${root.dataset.shapes}</span><span>${manifest.die_um[0]} × ${manifest.die_um[1]} µm</span>`;
    list?.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === s.focus)));
    if (tourBtn) tourBtn.textContent = s.touring ? root.dataset.stop : root.dataset.play;
    if (slider && s.touring) slider.value = Math.round(s.target * 100);
  };
  api = await mountChip3D(stage, { manifest, base, package: root.dataset.package !== 'false', onState: render });
  root.classList.add('is-live');
  if (list) {
    list.innerHTML = api.state.layers.map((l) => `<li><button type="button" class="layerbtn" aria-pressed="false"><i style="--c:${l.color}"></i>${l.label}</button></li>`).join('');
    list.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { api.stopTour(); api.focus(i); if (api.state.target < 0.6) { api.setOpen(1); slider && (slider.value = 100); } }));
  }
  slider?.addEventListener('input', () => { api.stopTour(); api.setOpen(slider.value / 100); });
  tourBtn?.addEventListener('click', () => (api.state.touring ? api.stopTour() : api.tour()));
  render({ ...api.state, current: null });
  if (root.dataset.package === 'false') api.setOpen(1);
  return api;
}
