// Home hero loader: the poster paints first; the 3D teardown (three.js) loads on the visitor's
// first scroll, touch, key or pointer move, so it never delays the first screen.
const hero = document.querySelector('[data-hero]');
if (hero) {
  const evs = ['scroll', 'wheel', 'pointermove', 'pointerdown', 'touchstart', 'keydown'];
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    evs.forEach((e) => removeEventListener(e, go));
    import('./hero3d.src.js').then((m) => m.boot());
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || window.__heroNow) go();
  else evs.forEach((e) => addEventListener(e, go, { passive: true }));
}
