// Product page teardown: the 3D code loads only when the visitor asks for it.
const root = document.querySelector('[data-teardown]');
const start = root?.querySelector('[data-start]');
if (root && start) {
  start.addEventListener('click', async () => {
    start.setAttribute('aria-busy', 'true');
    start.disabled = true;
    try {
      const { webglOK, mountTeardown } = await import('./chip3d.src.js');
      if (!webglOK()) throw new Error('webgl');
      await mountTeardown(root);
      start.hidden = true;
    } catch {
      start.removeAttribute('aria-busy');
      root.querySelector('[data-fallback]')?.removeAttribute('hidden');
    }
  });
}
