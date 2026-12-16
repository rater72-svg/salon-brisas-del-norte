/* =========================================================
   EFECTOS GRÁFICOS
   ========================================================= */
const FX = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('fx');

  function splitTitle(el){
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const wi = document.createElement('span'); wi.className = 'wi';
          wi.style.setProperty('--i', i++); wi.textContent = part;
          w.appendChild(wi); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
    el.classList.add('fx-title');
  }

  const io = (!reduce && 'IntersectionObserver' in window) ? new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' }) : null;

  function reveal(el){
    el.classList.add('in');
    if (el.classList.contains('fx-img')) {
      const done = ev => { if (ev.propertyName === 'transform' && ev.target === el) { el.classList.add('done'); el.removeEventListener('transitionend', done); } };
      el.addEventListener('transitionend', done);
    }
  }
  function watch(els){ els.forEach(el => io ? io.observe(el) : el.classList.add('in', 'done')); }
  function replay(view){
    if (!view) return;
    const els = [...view.querySelectorAll('.fx-title, .fx-img')];
    if (io) els.forEach(el => { io.unobserve(el); el.classList.remove('in', 'done'); });
    const subir = [...view.querySelectorAll('[data-fx], [data-fx-group]')];
    if (ioSubir) subir.forEach(el => { ioSubir.unobserve(el); esperar(el); ioSubir.observe(el); });
    requestAnimationFrame(() => requestAnimationFrame(() => watch(els)));
  }

  /* Aparición al hacer scroll */
  const GRUPOS = '.listing-body .ed-rows, .amenities, .listing-body .chips, .book-steps, #miniPkgs, #reviews .cards-3, .nums, .ed-cols, .events-row, .standards .ed-rows, .faq, .contact-info';
  const SUELTOS = '.split-head p.muted, .listing-body .lead, .hero-panel > .kicker, .hero-panel > p, .hero-panel > .hero-actions';
  const ioSubir = (!reduce && 'IntersectionObserver' in window) ? new IntersectionObserver(entries => {
    if (document.documentElement.classList.contains('intro-on')) return;
    entries.forEach(e => { if (e.isIntersecting) { ioSubir.unobserve(e.target); mostrar(e.target); } });
  }, { threshold: .08, rootMargin: '0px 0px -6% 0px' }) : null;
  const piezas = el => el.hasAttribute('data-fx-group') ? [...el.children] : [el];

  function esperar(el){
    piezas(el).forEach(p => { p.fxTurno = (p.fxTurno || 0) + 1; p.classList.remove('fx-go'); p.classList.add('fx-wait'); p.style.removeProperty('--fxd'); });
    el.querySelectorAll('[data-count]').forEach(b => { b.fxTurno = (b.fxTurno || 0) + 1; b.textContent = b.dataset.count; });
  }
  function mostrar(el){
    piezas(el).forEach((p, i) => {
      const turno = p.fxTurno, retraso = (parseInt(p.dataset.fxDelay, 10) || 0) + Math.min(i, 6) * 90;
      p.style.setProperty('--fxd', retraso + 'ms');
      p.classList.add('fx-go');
      void p.offsetWidth;
      p.classList.remove('fx-wait');
      setTimeout(() => { if (p.fxTurno === turno) { p.classList.remove('fx-go'); p.style.removeProperty('--fxd'); if (!p.className) p.removeAttribute('class'); if (!p.getAttribute('style')) p.removeAttribute('style'); } }, retraso + 1000);
    });
    el.querySelectorAll('[data-count]').forEach(contar);
  }
  function contar(b){
    const final = b.dataset.count, m = /^(\d+(?:\.(\d+))?)(.*)$/.exec(final);
    if (!m) return;
    const meta = parseFloat(m[1]), dec = m[2] ? m[2].length : 0, turno = b.fxTurno, inicio = performance.now();
    const paso = ahora => {
      if (b.fxTurno !== turno) return;
      const t = Math.min(1, (ahora - inicio) / 1200), e = 1 - Math.pow(1 - t, 3);
      b.textContent = t < 1 ? (meta * e).toFixed(dec) + m[3] : final;
      if (t < 1) requestAnimationFrame(paso);
    };
    b.textContent = (0).toFixed(dec) + m[3];
    requestAnimationFrame(paso);
    setTimeout(() => { if (b.fxTurno === turno) b.textContent = final; }, 1400);
  }
  function prepararSubir(){
    document.querySelectorAll(GRUPOS).forEach(el => el.setAttribute('data-fx-group', ''));
    document.querySelectorAll(SUELTOS).forEach(el => { if (!el.closest('form')) el.setAttribute('data-fx', ''); });
    document.querySelectorAll('.nums b').forEach(b => { b.dataset.count = b.textContent.trim(); b.setAttribute('data-i18n-skip', ''); });
    if (ioSubir) document.querySelectorAll('[data-fx], [data-fx-group]').forEach(el => { esperar(el); ioSubir.observe(el); });
  }

  /* Parallax */
  let ticking = false;
  function parallax(){
    const vh = innerHeight;
    document.querySelectorAll('.view.active [data-parallax]').forEach(el => {
      const r = el.getBoundingClientRect();
      const off = (r.top + r.height / 2 - vh / 2) * -parseFloat(el.dataset.parallax);
      el.style.setProperty('--py', Math.max(-60, Math.min(60, off)).toFixed(1) + 'px');
    });
    portadas();
    ticking = false;
  }
  /* Portadas de página: --sp = cuánto de la portada ya salió de la pantalla (0 a 1) */
  function portadas(){
    const cab = (document.querySelector('.site-header') || {}).offsetHeight || 0; // la portada empieza bajo el encabezado fijo
    document.querySelectorAll('.view.active .page-hero[data-scroll]').forEach(h => {
      const r = h.getBoundingClientRect();
      h.style.setProperty('--sp', Math.max(0, Math.min(1, (cab - r.top) / Math.max(1, r.height))).toFixed(3));
    });
  }
  if (!reduce) {
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
    /* al cambiar de página puede no haber scroll: recalcular para no dejar una portada a medio efecto */
    addEventListener('hashchange', () => requestAnimationFrame(() => requestAnimationFrame(parallax)));
  }

  function init(){
    document.querySelectorAll('h1.t-serif, h2.t-serif, h1.t-bold, h2.t-bold').forEach(splitTitle);
    prepararSubir();
    if (!reduce) parallax();
  }
  return { init, watch, replay, splitTitle };
})();
