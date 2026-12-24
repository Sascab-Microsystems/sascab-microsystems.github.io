// Layout viewer: 2D deep zoom over the real GDS, plus the 3D layer stack.
// Zoomed out it paints the per-layer textures; zoomed in it decodes layout.bin.gz
// (leb128-delta-v1, see tools/gds_export.py) and draws the actual rectangles and polygons.
const root = document.querySelector('[data-viewer]');
if (root) init(root);

async function init(root) {
  const id = root.dataset.viewer;
  const base = `/assets/gds/${id}/`;
  const m = await fetch(`${base}manifest.json`).then((r) => r.json());
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const status = root.querySelector('[data-status]');
  const coord = root.querySelector('[data-coord]');
  const list = root.querySelector('[data-toggles]');
  const g = m.grid_nm / 1000; // units to µm
  const [wUm, hUm] = m.die_um;
  const on = new Set(m.layers.filter((l) => l.kind !== 'well').map((l) => l.id));
  const imgs = {};
  let vec = null, loading = false;

  list.innerHTML = m.layers.map((l) => `<li><label class="toggle"><input type="checkbox" value="${l.id}" ${on.has(l.id) ? 'checked' : ''}><i style="--c:${l.color}"></i>${l.label}</label></li>`).join('');
  list.addEventListener('change', (e) => { e.target.checked ? on.add(e.target.value) : on.delete(e.target.value); draw(); });

  for (const l of m.layers) {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => draw();
    im.src = `${base}tex/${l.id}.webp`;
    imgs[l.id] = im;
  }

  // View: scale in px per µm, offset in css px.
  const view = { s: 1, x: 0, y: 0 };
  let W = 0, H = 0, fit = 1;
  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const f = Math.min(W / wUm, H / hUm) * 0.92;
    if (!fit || view.s === fit) { view.s = f; view.x = (W - wUm * f) / 2; view.y = (H - hUm * f) / 2; }
    fit = f;
    draw();
  }
  new ResizeObserver(resize).observe(canvas);

  const zoom = () => view.s / fit;
  let queued = false;
  function draw() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  }
  function paint() {
    queued = false;
    ctx.fillStyle = getComputedStyle(root).getPropertyValue('--ink').trim() || '#16191a';
    ctx.fillRect(0, 0, W, H);
    const z = zoom();
    if (z > 2.5 && !vec && !loading) loadVector();
    const useVec = vec && z > 2.5;
    for (const l of m.layers) {
      if (!on.has(l.id)) continue;
      if (useVec) paintVector(l);
      else {
        const im = imgs[l.id];
        if (!im.complete || !im.naturalWidth) continue;
        ctx.globalAlpha = l.kind === 'well' ? 0.5 : 0.92;
        ctx.drawImage(im, view.x, view.y, wUm * view.s, hUm * view.s);
      }
    }
    ctx.globalAlpha = 1;
    root.querySelector('[data-zoom]').textContent = `${z < 10 ? z.toFixed(1) : Math.round(z)}×`;
  }

  // Screen <-> layout (µm, y up).
  const sx = (u) => view.x + u * view.s;
  const sy = (u) => view.y + (hUm - u) * view.s;

  function paintVector(l) {
    const d = vec[l.id];
    if (!d) return;
    const k = g * view.s;
    const minX = (-view.x) / view.s / g, maxX = (W - view.x) / view.s / g;
    const maxY = (hUm - (-view.y) / view.s) / g, minY = (hUm - (H - view.y) / view.s) / g;
    ctx.fillStyle = l.color;
    ctx.globalAlpha = l.kind === 'metal' ? 0.62 : l.kind === 'via' ? 0.9 : l.kind === 'well' ? 0.35 : 0.75;
    const r = d.rects;
    // Rects are sorted by y0: skip straight to the band that can be visible.
    let lo = 0, hi = r.length / 4;
    const y0min = minY - d.maxH;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (r[mid * 4 + 1] < y0min) lo = mid + 1; else hi = mid; }
    ctx.beginPath();
    for (let i = lo * 4; i < r.length; i += 4) {
      const y0 = r[i + 1];
      if (y0 > maxY) break;
      const x0 = r[i], w = r[i + 2], h = r[i + 3];
      if (x0 > maxX || x0 + w < minX || y0 + h < minY) continue;
      ctx.rect(view.x + x0 * k, view.y + (hUm - (y0 + h) * g) * view.s, Math.max(w * k, 0.5), Math.max(h * k, 0.5));
    }
    ctx.fill();
    ctx.beginPath();
    for (const p of d.polys) {
      if (p.x0 > maxX || p.x1 < minX || p.y0 > maxY || p.y1 < minY) continue;
      const v = p.v;
      ctx.moveTo(view.x + v[0] * k, view.y + (hUm - v[1] * g) * view.s);
      for (let j = 2; j < v.length; j += 2) ctx.lineTo(view.x + v[j] * k, view.y + (hUm - v[j + 1] * g) * view.s);
      ctx.closePath();
    }
    ctx.fill();
  }

  async function loadVector() {
    loading = true;
    status.hidden = false;
    status.textContent = root.dataset.loading;
    try {
      const res = await fetch(`${base}layout.bin.gz`);
      let buf = new Uint8Array(await res.arrayBuffer());
      if (buf[0] === 0x1f && buf[1] === 0x8b) {
        const ds = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
        buf = new Uint8Array(await new Response(ds).arrayBuffer());
      }
      vec = decode(buf, m.layers);
      status.hidden = true;
    } catch {
      status.textContent = root.dataset.failed;
    }
    draw();
  }

  // Pointer: drag to pan, wheel or pinch to zoom.
  const pts = new Map();
  let pinch = 0;
  const zoomAt = (f, cx, cy) => {
    const ns = Math.min(Math.max(view.s * f, fit * 0.5), fit * 400);
    f = ns / view.s;
    view.x = cx - (cx - view.x) * f; view.y = cy - (cy - view.y) * f; view.s = ns;
    draw();
  };
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); const r = canvas.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const ux = (e.clientX - r.left - view.x) / view.s, uy = hUm - (e.clientY - r.top - view.y) / view.s;
    if (ux >= 0 && ux <= wUm && uy >= 0 && uy <= hUm) coord.textContent = `x ${ux.toFixed(2)} µm, y ${uy.toFixed(2)} µm`;
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { view.x += e.clientX - prev[0]; view.y += e.clientY - prev[1]; draw(); }
    else if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      pinch = d;
    }
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', (e) => {
    const step = 60;
    const act = { ArrowLeft: () => (view.x += step), ArrowRight: () => (view.x -= step), ArrowUp: () => (view.y += step), ArrowDown: () => (view.y -= step), '+': () => zoomAt(1.4, W / 2, H / 2), '=': () => zoomAt(1.4, W / 2, H / 2), '-': () => zoomAt(1 / 1.4, W / 2, H / 2), '0': reset }[e.key];
    if (act) { e.preventDefault(); act(); draw(); }
  });
  function reset() { view.s = fit; view.x = (W - wUm * fit) / 2; view.y = (H - hUm * fit) / 2; draw(); }
  root.querySelector('[data-in]').addEventListener('click', () => zoomAt(1.6, W / 2, H / 2));
  root.querySelector('[data-out]').addEventListener('click', () => zoomAt(1 / 1.6, W / 2, H / 2));
  root.querySelector('[data-reset]').addEventListener('click', reset);
  window.__viewer = { view, zoomAt, get vec() { return vec; } };

  // 3D tab.
  const tabs = root.querySelectorAll('[role="tab"]');
  const panels = root.querySelectorAll('[role="tabpanel"]');
  let threeLoaded = false;
  const select = async (i) => {
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
    panels.forEach((p, j) => { p.hidden = i !== j; });
    if (i === 1 && !threeLoaded) {
      threeLoaded = true;
      const box = panels[1].querySelector('[data-teardown]');
      try {
        const { webglOK, mountTeardown } = await import('./chip3d.src.js');
        if (!webglOK()) throw new Error('webgl');
        await mountTeardown(box);
      } catch { box.querySelector('[data-fallback]')?.removeAttribute('hidden'); }
    }
    if (i === 0) resize();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; tabs[n].focus(); select(n); } });
  });
}

function decode(buf, layers) {
  let p = 0;
  const uv = () => { let v = 0, s = 0, b; do { b = buf[p++]; v += (b & 0x7f) * 2 ** s; s += 7; } while (b & 0x80); return v; };
  const zz = (v) => (v % 2 ? -(v + 1) / 2 : v / 2);
  const out = {};
  for (const l of layers) {
    p = l.rectOffset;
    const rects = new Int32Array(l.rects * 4);
    let px = 0, py = 0, maxH = 0;
    for (let i = 0; i < l.rects; i++) {
      const x0 = px + zz(uv()), y0 = py + uv(), w = uv(), h = uv();
      rects.set([x0, y0, w, h], i * 4);
      if (h > maxH) maxH = h;
      px = x0; py = y0;
    }
    p = l.polyOffset;
    const polys = [];
    for (let i = 0; i < l.polys; i++) {
      const n = uv();
      const v = new Int32Array(n * 2);
      let lx = 0, ly = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let j = 0; j < n; j++) {
        lx += zz(uv()); ly += zz(uv());
        v[j * 2] = lx; v[j * 2 + 1] = ly;
        if (lx < x0) x0 = lx; if (lx > x1) x1 = lx; if (ly < y0) y0 = ly; if (ly > y1) y1 = ly;
      }
      polys.push({ v, x0, y0, x1, y1 });
    }
    out[l.id] = { rects, polys, maxH };
  }
  return out;
}
