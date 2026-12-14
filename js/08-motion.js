/* =========================================================
   MOTION GRAPHICS CON ANIME.JS
   - Intro de portada (una vez por sesión): logo que se dibuja, crestas de
     montaña trazadas en línea, nombre letra por letra y salida hacia arriba.
   - Franjas de cordillera SVG: capas que suben escalonadas, cresta que se
     dibuja al entrar en pantalla y parallax por capa al hacer scroll.
   ========================================================= */
const MG = (() => {
  const html = document.documentElement;
  const hasAnime = typeof anime === 'function';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const on = hasAnime && !reduce;
  if (on) html.classList.add('mg');

  /* Crestas en un lienzo de 1440×160; las capas bajan hasta y=260 para que el parallax no deje huecos */
  const RIDGES = {
    l1: 'M0 95 L120 60 L230 88 L340 40 L470 82 L600 30 L720 76 L860 22 L990 70 L1110 38 L1240 80 L1350 50 L1440 72',
    l2: 'M0 115 L150 80 L280 108 L420 66 L560 104 L700 72 L840 110 L980 62 L1120 100 L1260 74 L1440 104',
    l3: 'M0 135 L180 108 L330 130 L500 100 L660 128 L820 104 L1000 132 L1170 106 L1320 126 L1440 112'
  };
  const fill = d => d + ' L1440 260 L0 260 Z';

  function buildRidge(el){
    el.innerHTML = `<svg viewBox="0 0 1440 160" preserveAspectRatio="xMidYMax slice">
      <g data-depth="0.03"><path class="r-layer l1" d="${fill(RIDGES.l1)}"/><path class="r-line" d="${RIDGES.l1}"/></g>
      <g data-depth="0.07"><path class="r-layer l2" d="${fill(RIDGES.l2)}"/></g>
      <g data-depth="0.12"><path class="r-layer l3" d="${fill(RIDGES.l3)}"/></g></svg>`;
    resetRidge(el);
  }
  function resetRidge(el){
    el.classList.remove('drawn');
    if (!on) return;
    const line = el.querySelector('.r-line');
    anime.remove([line, ...el.querySelectorAll('.r-layer')]);
    const len = line.getTotalLength();
    line.style.strokeDasharray = len; line.style.strokeDashoffset = len;
  }
  function drawRidge(el){
    el.classList.add('drawn');
    anime({ targets: el.querySelectorAll('.r-layer'), translateY: [60, 0], opacity: [0, 1],
            duration: 1400, delay: anime.stagger(160), easing: 'easeOutQuart' });
    anime({ targets: el.querySelector('.r-line'), strokeDashoffset: [anime.setDashoffset, 0],
            duration: 1800, delay: 200, easing: 'easeInOutSine' });
  }
  const io = on ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { drawRidge(e.target); io.unobserve(e.target); }
  }), { threshold: .3 }) : null;

  function replay(view){
    if (!view || !io) return;
    view.querySelectorAll('.ridge').forEach(r => { io.unobserve(r); resetRidge(r); io.observe(r); });
  }

  /* Parallax por capa */
  let ticking = false;
  function parallax(){
    const vh = innerHeight;
    document.querySelectorAll('.view.active .ridge').forEach(r => {
      const off = r.getBoundingClientRect().top + r.offsetHeight / 2 - vh / 2;
      r.querySelectorAll('[data-depth]').forEach(g => {
        const y = Math.max(-34, Math.min(34, off * -parseFloat(g.dataset.depth)));
        g.style.transform = `translateY(${y.toFixed(1)}px)`;
      });
    });
    ticking = false;
  }

  /* ---------- Intro de portada ---------- */
  let tl = null;
  function introMarkup(){
    return `<div id="intro" class="intro" role="dialog" aria-label="Presentación de Salón Brisas del Norte">
      <div class="intro-inner">
        <img class="intro-img" src="assets/logo-intro.webp" alt="Salón Brisas del Norte" width="560" height="480">
        <div class="intro-kicker">Salón de eventos · Chalatenango, El Salvador</div>
      </div>
      <svg class="intro-ridges" viewBox="0 0 1440 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path class="pre" d="${RIDGES.l1}"/><path class="pre" d="${RIDGES.l2}"/><path class="pre" d="${RIDGES.l3}"/></svg>
      <button type="button" class="intro-skip" id="introSkip">Saltar intro</button>
    </div>`;
  }
  function finishIntro(){
    const el = document.getElementById('intro');
    if (el) el.remove();
    html.classList.remove('intro-on', 'intro-lock');
    try { sessionStorage.setItem('introVista', '1'); } catch (e) {}
    document.removeEventListener('keydown', escSkip);
    tl = null;
    /* Re-lanza las animaciones de la vista ahora que se ve */
    const v = document.querySelector('.view.active');
    FX.replay(v); replay(v);
  }
  function skip(){
    if (!tl) return;
    tl.pause();
    html.classList.remove('intro-on');
    anime({ targets: '#intro', translateY: '-100%', duration: 450, easing: 'easeInQuart', complete: finishIntro });
  }
  const escSkip = e => { if (e.key === 'Escape') skip(); };

  function playIntro(){
    if (!on) { html.classList.remove('intro-on', 'intro-lock'); return; }
    if (!document.getElementById('intro')) document.body.insertAdjacentHTML('afterbegin', introMarkup());
    html.classList.add('intro-lock');
    document.getElementById('introSkip').addEventListener('click', skip);
    document.addEventListener('keydown', escSkip);
    tl = anime.timeline({ easing: 'easeOutExpo' })
      .add({ targets: '#intro .intro-img', opacity: [0, 1], scale: [.8, 1], translateY: [30, 0],
             filter: ['blur(12px)', 'blur(0px)'], duration: 1300 })
      .add({ targets: '#intro .intro-ridges path', strokeDashoffset: [anime.setDashoffset, 0],
             duration: 1300, delay: anime.stagger(140), easing: 'easeInOutQuad' }, 200)
      .add({ targets: '#intro .intro-kicker', translateY: [10, 0], opacity: [0, 1], duration: 600 }, 1000)
      .add({ targets: '#intro', translateY: ['0%', '-100%'], duration: 900, easing: 'easeInOutQuart',
             begin: () => html.classList.remove('intro-on'), complete: finishIntro }, 2500);
  }

  function init(){
    document.querySelectorAll('.ridge').forEach(buildRidge);
    if (on) { addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true }); parallax(); }
    if (html.classList.contains('intro-on')) playIntro();
  }
  return { init, replay, playIntro };
})();
