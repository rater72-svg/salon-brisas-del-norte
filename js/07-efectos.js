/* =========================================================
   EFECTOS GRÁFICOS (títulos en cascada, revelado de imágenes, parallax)
   ========================================================= */
const FX = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('fx');

  /* Envuelve cada palabra de un título en <span class="w"><span class="wi">, conservando <em>/<span> */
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
  /* Al cambiar de vista, reinicia las animaciones para que se repitan */
  function replay(view){
    if (!view) return;
    const els = [...view.querySelectorAll('.fx-title, .fx-img')];
    if (io) els.forEach(el => { io.unobserve(el); el.classList.remove('in', 'done'); });
    requestAnimationFrame(() => requestAnimationFrame(() => watch(els)));
  }

  /* Parallax: desplaza suavemente las fotos con data-parallax según el scroll */
  let ticking = false;
  function parallax(){
    const vh = innerHeight;
    document.querySelectorAll('.view.active [data-parallax]').forEach(el => {
      const r = el.getBoundingClientRect();
      const off = (r.top + r.height / 2 - vh / 2) * -parseFloat(el.dataset.parallax);
      el.style.setProperty('--py', Math.max(-60, Math.min(60, off)).toFixed(1) + 'px');
    });
    ticking = false;
  }
  if (!reduce) addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });

  function init(){
    document.querySelectorAll('h1.t-serif, h2.t-serif, h1.t-bold, h2.t-bold').forEach(splitTitle);
    if (!reduce) parallax();
  }
  return { init, watch, replay };
})();
