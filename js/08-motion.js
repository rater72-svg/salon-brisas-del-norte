/* =========================================================
   MOTION GRAPHICS
   ========================================================= */
const MG = (() => {
  const html = document.documentElement;
  const hasAnime = typeof anime === 'function';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const on = hasAnime && !reduce;
  if (on) html.classList.add('mg');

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

  /* Parallax */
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

  /* Intro de portada */
  let tl = null;
  function introMarkup(){
    const foto = PHOTOS[0].src;
    const pista = matchMedia('(hover: hover)').matches ? 'Mueve el cursor para ver el salón a todo color.' : 'Desliza el dedo para ver el salón a todo color.';
    return `<div id="intro" class="intro" role="dialog" aria-label="Presentación de Salón Brisas del Norte">
      <div class="intro-foto" aria-hidden="true">
        <img class="intro-base" src="${foto}" alt="">
        <svg class="intro-color" id="introColor">
          <defs>
            <filter id="introGoo" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="22"/>
              <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -10"/>
            </filter>
            <mask id="introMascara" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
              <g id="introGotas" filter="url(#introGoo)"></g>
            </mask>
          </defs>
          <image href="${foto}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" mask="url(#introMascara)"/>
        </svg>
      </div>
      <div class="intro-inner">
        <img class="intro-img" src="assets/logo-intro.webp" alt="Salón Brisas del Norte" width="560" height="480">
        <div class="intro-kicker">Salón de eventos · Chalatenango, El Salvador</div>
        <p class="intro-pista">${pista}</p>
        <button type="button" class="intro-entrar" id="introEnter">Entrar</button>
      </div>
      <svg class="intro-ridges" viewBox="0 0 1440 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path class="pre" d="${RIDGES.l1}"/><path class="pre" d="${RIDGES.l2}"/><path class="pre" d="${RIDGES.l3}"/></svg>
      <button type="button" class="intro-skip" id="introSkip">Saltar intro</button>
    </div>`;
  }
  function finishIntro(){
    clearTimeout(salida);
    const el = document.getElementById('intro');
    if (el) el.remove();
    html.classList.remove('intro-on', 'intro-lock');
    try { sessionStorage.setItem('introVista', '1'); } catch (e) {}
    document.removeEventListener('keydown', escSkip);
    tl = null;
    const v = document.querySelector('.view.active');
    FX.replay(v); replay(v);
  }
  function skip(){
    if (!tl) return;
    tl.pause();
    html.classList.remove('intro-on');
    anime({ targets: '#intro', translateY: '-100%', duration: 450, easing: 'easeInQuart', complete: finishIntro });
  }
  const escSkip = e => { if (['Escape', 'ArrowDown', 'PageDown', ' '].includes(e.key)) skip(); };

  function playIntro(){
    if (!on) { html.classList.remove('intro-on', 'intro-lock'); return; }
    if (!document.getElementById('intro')) document.body.insertAdjacentHTML('afterbegin', introMarkup());
    html.classList.add('intro-lock');
    document.getElementById('introSkip').addEventListener('click', skip);
    document.getElementById('introEnter').addEventListener('click', skip);
    document.addEventListener('keydown', escSkip);
    document.getElementById('intro').addEventListener('wheel', e => { if (e.deltaY > 0) skip(); }, { passive: true });
    clearTimeout(salida); salida = setTimeout(skip, DURACION);
    revelar();
    tl = anime.timeline({ easing: 'easeOutExpo' })
      .add({ targets: '#intro .intro-img', opacity: [0, 1], scale: [.8, 1], translateY: [30, 0],
             filter: ['blur(12px)', 'blur(0px)'], duration: 1300 })
      .add({ targets: '#intro .intro-ridges path', strokeDashoffset: [anime.setDashoffset, 0],
             duration: 1300, delay: anime.stagger(140), easing: 'easeInOutQuad' }, 200)
      .add({ targets: '#intro .intro-kicker, #intro .intro-pista, #intro .intro-entrar', translateY: [10, 0], opacity: [0, 1],
             duration: 600, delay: anime.stagger(120) }, 1000);
  }

  /* Máscara líquida: varias gotas siguen al cursor, cada una más lenta que la anterior,
     y el filtro «goo» las funde en una sola mancha con estela. Por ella se ve la foto a color.
     Sin cursor (o en celular hasta que deslizan el dedo) la mancha se mueve sola. */
  const DURACION = 8000;
  let salida = 0;
  function revelar(){
    const intro = document.getElementById('intro'), capa = document.getElementById('introGotas');
    if (!intro || !capa) return;
    const NS = 'http://www.w3.org/2000/svg', N = 10, inicio = performance.now();
    const gotas = Array.from({ length: N }, () => {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('fill', '#fff'); capa.appendChild(c);
      return { x: innerWidth * .62, y: innerHeight * .45, c };
    });
    /* Tres gotas pequeñas giran alrededor de la cabeza para que el borde ondule como líquido */
    const orbitas = [[.9, 1.3, 0], [1.4, .8, 2.1], [1.1, 1.7, 4.2]].map(([a, b, fase]) => {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('fill', '#fff'); c.classList.add('orbita'); capa.appendChild(c);
      return { a, b, fase, c };
    });
    let mx = gotas[0].x, my = gotas[0].y, ultimo = -1e9;
    const mover = e => { mx = e.clientX; my = e.clientY; ultimo = performance.now(); };
    intro.addEventListener('pointermove', mover);
    intro.addEventListener('pointerdown', mover);
    const paso = ahora => {
      if (!document.body.contains(intro)) return;
      const W = innerWidth, H = innerHeight, k = (ahora - inicio) / 1000;
      if (ahora - ultimo > 2500) { mx = W * (.5 + .3 * Math.sin(k * .7)); my = H * (.45 + .2 * Math.sin(k * 1.13 + 1)); }
      const R = Math.max(90, Math.min(190, Math.min(W, H) * .16)) * Math.min(1, k / .9);
      gotas.forEach((g, i) => {
        const guia = i ? gotas[i - 1] : { x: mx, y: my };
        const f = i ? .38 : .16;
        g.x += (guia.x - g.x) * f; g.y += (guia.y - g.y) * f;
        g.c.setAttribute('cx', g.x.toFixed(1)); g.c.setAttribute('cy', g.y.toFixed(1));
        g.c.setAttribute('r', (R * (1 - i / N * .72)).toFixed(1));
      });
      const cab = gotas[0];
      orbitas.forEach(o => {
        o.c.setAttribute('cx', (cab.x + Math.cos(k * o.a + o.fase) * R * .55).toFixed(1));
        o.c.setAttribute('cy', (cab.y + Math.sin(k * o.b + o.fase) * R * .5).toFixed(1));
        o.c.setAttribute('r', (R * (.42 + .08 * Math.sin(k * 2 + o.fase))).toFixed(1));
      });
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  function init(){
    document.querySelectorAll('.ridge').forEach(buildRidge);
    if (on) { addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true }); parallax(); }
    if (html.classList.contains('intro-on')) playIntro();
  }
  return { init, replay, playIntro };
})();
