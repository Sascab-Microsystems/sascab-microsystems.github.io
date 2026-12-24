// Sascab site behaviour: navigation, mega panels, reveal, the design-flow diagram, forms and the
// quantity stepper. Plain ES module, no dependencies.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lang = document.documentElement.lang === 'es' ? 'es' : 'en';
const T = (en, es) => (lang === 'es' ? es : en);

/* ---------- navigation: hide on scroll down, show on scroll up ---------- */
const navEl = $('[data-nav]');
if (navEl) {
  let lastY = scrollY, ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      const open = navEl.classList.contains('is-menu-open') || $$('[data-mega].is-open').length;
      navEl.classList.toggle('is-hidden', !open && y > lastY && y > 160);
      lastY = y;
      ticking = false;
    });
  }, { passive: true });

  const closeMegas = (except) => $$('[data-mega-btn]').forEach((b) => {
    if (b === except) return;
    b.setAttribute('aria-expanded', 'false');
    $('#' + b.getAttribute('aria-controls'))?.classList.remove('is-open');
  });
  $$('[data-mega-btn]').forEach((b) => {
    const panel = $('#' + b.getAttribute('aria-controls'));
    b.setAttribute('role', 'button');
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); b.click(); } });
    b.addEventListener('click', (e) => {
      e.preventDefault();
      const on = b.getAttribute('aria-expanded') !== 'true';
      closeMegas(b);
      b.setAttribute('aria-expanded', String(on));
      panel.classList.toggle('is-open', on);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openBtn = $$('[data-mega-btn]').find((b) => b.getAttribute('aria-expanded') === 'true');
    closeMegas();
    openBtn?.focus();
    if (navEl.classList.contains('is-menu-open')) { navEl.classList.remove('is-menu-open'); $('[data-menu-btn]').setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav__links > li')) closeMegas(); });

  const menuBtn = $('[data-menu-btn]');
  menuBtn?.addEventListener('click', () => {
    const on = !navEl.classList.contains('is-menu-open');
    navEl.classList.toggle('is-menu-open', on);
    menuBtn.setAttribute('aria-expanded', String(on));
    document.body.style.overflow = on ? 'hidden' : '';
  });
}

/* ---------- dark navigation over the dark hero ---------- */
const heroEl = $('[data-hero]') || $('main > .theme-dark:first-child') || $('main > .chapters + .theme-dark');
if (navEl && heroEl && 'IntersectionObserver' in window) {
  navEl.classList.add('theme-dark');
  new IntersectionObserver(([e]) => navEl.classList.toggle('theme-dark', e.isIntersecting), { rootMargin: `-${64}px 0px 0px 0px`, threshold: 0 })
    .observe(heroEl.querySelector('.hero__pin') || heroEl);
}

/* ---------- reveal once ---------- */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach((el) => io.observe(el));
} else {
  $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
}

/* ---------- design-flow diagram ---------- */
const flowEl = $('[data-flow]');
if (flowEl) {
  const data = JSON.parse($('[data-flow-data]').textContent);
  const panel = $('#flow-panel');
  const stages = $$('.stage', flowEl);
  const select = (g) => {
    const s = data.find((d) => d.id === g.dataset.stage);
    stages.forEach((x) => x.setAttribute('aria-pressed', String(x === g)));
    ['t', 'd', 'tool', 'checks', 'out'].forEach((k) => { $(`[data-f="${k}"]`, panel).textContent = s[k]; });
  };
  stages.forEach((g, i) => {
    g.addEventListener('click', () => select(g));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(g); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); stages[(i + 1) % stages.length].focus(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); stages[(i - 1 + stages.length) % stages.length].focus(); }
    });
  });
}

/* ---------- quantity stepper: starts at 100, steps of 10, free typing ---------- */
$$('[data-stepper]').forEach((st) => {
  const input = $('input', st);
  const [dec, inc] = $$('button', st);
  const val = () => Math.max(1, parseInt(input.value.replace(/[^0-9]/g, ''), 10) || 1);
  const sync = () => { dec.disabled = val() <= 1; };
  dec.addEventListener('click', () => { const v = val(); input.value = String(Math.max(1, v % 10 ? v - (v % 10) : v - 10)); sync(); input.dispatchEvent(new Event('change')); });
  inc.addEventListener('click', () => { input.value = String((Math.floor(val() / 10) + 1) * 10); sync(); input.dispatchEvent(new Event('change')); });
  input.addEventListener('input', () => { input.value = input.value.replace(/[^0-9]/g, '').slice(0, 9); sync(); });
  input.addEventListener('blur', () => { input.value = String(val()); sync(); });
  sync();
});

/* ---------- forms ---------- */
const msg = {
  invalid: T('Some fields need attention. Check the highlighted ones.', 'Algunos campos necesitan atención. Revisa los marcados.'),
  consent: T('Please accept the privacy notice so we can store your details.', 'Acepta el aviso de privacidad para que podamos guardar tus datos.'),
  offline: T('Nothing was sent: this form is not connected yet. Please write to contacto@sascabmicro.com.', 'No se envió nada: este formulario aún no está conectado. Escríbenos a contacto@sascabmicro.com.'),
  fail: T('That did not go through. Please try again in a minute or write to contacto@sascabmicro.com.', 'No se pudo enviar. Intenta de nuevo en un minuto o escribe a contacto@sascabmicro.com.'),
  sending: T('Sending…', 'Enviando…'),
};

$$('[data-source]').forEach((i) => { i.value = location.pathname; });
// Prefill from the query string (?product=SC-A01&topic=feasibility-call).
const qs = new URLSearchParams(location.search);
$$('form[data-form]').forEach((f) => {
  for (const [k, v] of qs) { const el = f.elements.namedItem(k); if (el && !el.value) el.value = v; }
});

// One HubSpot form (firstname, email, message) receives every site form;
// the other fields travel as labeled lines in the message.
function hubspotPayload(form) {
  const fields = [];
  const lines = [`Form: ${form.dataset.form || 'site'}`];
  let note = '';
  for (const [name, value] of new FormData(form)) {
    if (name === 'consent' || value === '') continue;
    if (name === 'firstname' || name === 'email') fields.push({ objectTypeId: '0-1', name, value: String(value) });
    else if (name === 'message' || name === 'description') note = String(value);
    else lines.push(`${name}: ${value}`);
  }
  if (note) lines.push('', note);
  fields.push({ objectTypeId: '0-1', name: 'message', value: lines.join('\n').slice(0, 65000) });
  return {
    fields,
    context: { pageUri: location.href, pageName: document.title },
    legalConsentOptions: { consent: { consentToProcess: true, text: $('.check span', form)?.textContent.trim().slice(0, 1000) || '' } },
  };
}

$$('form[data-form]').forEach((form) => {
  const status = $('.form__status', form);
  const btn = $('button[type="submit"]', form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.className = 'form__status';
    let ok = true;
    $$('input, select, textarea', form).forEach((el) => {
      if (el.type === 'hidden' || el.type === 'checkbox') return;
      const good = el.checkValidity();
      el.setAttribute('aria-invalid', String(!good));
      if (!good && ok) { ok = false; el.focus(); }
    });
    if (!ok) { status.textContent = msg.invalid; status.classList.add('is-error'); return; }
    const consentBox = form.elements.namedItem('consent');
    if (consentBox && !consentBox.checked) { status.textContent = msg.consent; status.classList.add('is-error'); consentBox.focus(); return; }
    const url = form.dataset.endpoint;
    if (!url) { status.textContent = msg.offline; return; }
    btn.setAttribute('aria-busy', 'true'); btn.disabled = true;
    status.textContent = msg.sending;
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(hubspotPayload(form)) });
      if (!r.ok) throw new Error(String(r.status));
      const done = form.dataset.done || T('Thank you. We received your message and will reply by email.', 'Gracias. Recibimos tu mensaje y te responderemos por correo.');
      const box = document.createElement('div');
      box.className = 'form__ok';
      box.setAttribute('role', 'status');
      box.innerHTML = `<h3>${form.dataset.doneTitle || T('Received', 'Recibido')}</h3><p></p>`;
      box.querySelector('p').textContent = done;
      if (form.dataset.form === 'guide') box.insertAdjacentHTML('beforeend', `<p><a class="link" href="/downloads/from-idea-to-silicon.pdf" download>${T('Download the guide (PDF)', 'Descarga la guía (PDF, en inglés)')}</a></p>`);
      form.replaceWith(box);
      window.dispatchEvent(new CustomEvent('sascab:lead', { detail: { form: form.dataset.form } }));
    } catch {
      status.textContent = msg.fail; status.classList.add('is-error');
      btn.removeAttribute('aria-busy'); btn.disabled = false;
    }
  });
});

/* ---------- division showroom: one chip per screen, pausable autoplay ---------- */
$$('[data-showroom]').forEach((room) => {
  const slides = $$('.slide', room);
  const dots = $$('[data-go]', room);
  const pauseBtn = $('[data-pause]', room);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, timer = 0, paused = reduce, hover = false;
  const show = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, j) => {
      const on = j === i;
      s.classList.toggle('is-on', on);
      if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
      $$('a, button', s).forEach((a) => { if (on) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); });
    });
    dots.forEach((d, j) => d.setAttribute('aria-current', String(j === i)));
    [i, (i + 1) % slides.length].forEach((k) => { const im = $('img[data-src]', slides[k]); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } });
  };
  const tick = () => { clearTimeout(timer); if (!paused && !hover && !document.hidden) timer = setTimeout(() => { show(i + 1); tick(); }, 6500); };
  const setPaused = (p) => {
    paused = p;
    pauseBtn.setAttribute('aria-pressed', String(p));
    pauseBtn.textContent = p ? pauseBtn.dataset.playLabel : pauseBtn.dataset.pauseLabel;
    tick();
  };
  $('[data-prev]', room).addEventListener('click', () => { show(i - 1); tick(); });
  $('[data-next]', room).addEventListener('click', () => { show(i + 1); tick(); });
  dots.forEach((d) => d.addEventListener('click', () => { show(+d.dataset.go); tick(); }));
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  room.addEventListener('pointerenter', () => { hover = true; tick(); });
  room.addEventListener('pointerleave', () => { hover = false; tick(); });
  room.addEventListener('focusin', () => { hover = true; tick(); });
  room.addEventListener('focusout', () => { hover = false; tick(); });
  room.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { show(i + 1); tick(); }
    if (e.key === 'ArrowLeft') { show(i - 1); tick(); }
  });
  document.addEventListener('visibilitychange', tick);
  // Swipe on touch screens.
  let x0 = null;
  room.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  room.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) { show(i + (dx < 0 ? 1 : -1)); tick(); }
    x0 = null;
  });
  setPaused(paused);
  addEventListener('load', () => show(i), { once: true });
});

/* ---------- product chapter index: marks the chapter in view ---------- */
$$('[data-chapters]').forEach((nav) => {
  const links = $$('a', nav);
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.removeAttribute('aria-current'));
      map.get(e.target.id)?.setAttribute('aria-current', 'true');
      nav.classList.toggle('is-dark', e.target.classList.contains('theme-dark'));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
});
