/* =========================================================
   VIDEOS: se reproducen solo cuando se ven, con botón de pausa,
   barra de progreso y la ventana de Inicio que crece con el scroll
   ========================================================= */
const VID = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [...document.querySelectorAll('[data-vid]')].map(box => ({
    box, v: box.querySelector('video'), btn: box.querySelector('.vid-toggle'),
    bar: box.querySelector('.vid-progress'), visible: false,
    user: reduce            /* con movimiento reducido no se reproduce solo: espera al botón */
  }));

  function setBtn(s){
    s.btn.setAttribute('aria-pressed', String(s.user));
    s.btn.setAttribute('aria-label', s.user ? 'Reproducir video' : 'Pausar video');
  }
  function sync(s){
    if (s.visible && !s.user && !document.hidden) {
      if (s.v.preload !== 'auto') s.v.preload = 'auto';
      const pr = s.v.play(); if (pr) pr.catch(() => {});
    } else if (!s.v.paused) s.v.pause();
  }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(e => {
      const s = items.find(it => it.box === e.target); if (!s) return;
      s.visible = e.isIntersecting && e.intersectionRatio >= .3;
      if (s.visible) s.box.classList.add('in');
      sync(s);
    });
  }, { threshold: [0, .3, .6] }) : null;

  /* Inicio: --p va de 0 (tarjeta) a 1 (pantalla completa) mientras la ventana sube hasta el centro */
  const reel = document.querySelector('.reel');
  let ticking = false;
  function progress(){
    ticking = false;
    if (!reel || !reel.offsetParent) return;
    const r = reel.getBoundingClientRect(), vh = innerHeight;
    let p = (vh - r.top) / (vh / 2 + r.height / 2);
    p = Math.max(0, Math.min(1, p));
    p = p * p * (3 - 2 * p);                       /* suavizado */
    reel.style.setProperty('--p', p.toFixed(3));
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(progress); } };

  function init(){
    items.forEach(s => {
      if (!s.v) return;
      setBtn(s);
      s.btn && s.btn.addEventListener('click', () => {
        s.user = !s.user; setBtn(s);
        if (!s.user) { s.v.preload = 'auto'; const pr = s.v.play(); if (pr) pr.catch(() => {}); }
        else s.v.pause();
      });
      s.v.addEventListener('timeupdate', () => {
        if (s.bar && s.v.duration) s.bar.style.setProperty('--t', (s.v.currentTime / s.v.duration).toFixed(3));
      });
      io ? io.observe(s.box) : (s.visible = true, s.box.classList.add('in'));
    });
    document.addEventListener('visibilitychange', () => items.forEach(sync));
    if (!reduce) { addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); progress(); }
  }

  /* Al cambiar de página: pausa los videos ocultos y repite la animación de entrada */
  function replay(view){
    items.forEach(s => {
      if (view && view.contains(s.box)) { s.box.classList.remove('in'); if (io) { io.unobserve(s.box); requestAnimationFrame(() => io.observe(s.box)); } }
      else { s.visible = false; sync(s); }
    });
    requestAnimationFrame(progress);
  }
  return { init, replay };
})();
