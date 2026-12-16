/* =========================================================
   VIDEOS
   ========================================================= */
const VID = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Empiezan pausados con «movimiento reducido» o con el ahorro de datos del teléfono:
     así no gastan datos móviles hasta que el cliente toca reproducir. */
  const pausaInicial = () => reduce || !!(navigator.connection && navigator.connection.saveData);
  const items = [...document.querySelectorAll('[data-vid]')].map(box => ({
    box, v: box.querySelector('video'), btn: box.querySelector('.vid-toggle'),
    bar: box.querySelector('.vid-progress'), visible: false,
    user: pausaInicial()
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

  const reel = document.querySelector('.reel');
  let ticking = false;
  function progress(){
    ticking = false;
    if (!reel || !reel.offsetParent) return;
    const r = reel.getBoundingClientRect(), vh = innerHeight;
    let p = (vh - r.top) / (vh / 2 + r.height / 2);
    p = Math.max(0, Math.min(1, p));
    p = p * p * (3 - 2 * p);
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

  function replay(view){
    items.forEach(s => {
      if (view && view.contains(s.box)) { s.box.classList.remove('in'); if (io) { io.unobserve(s.box); requestAnimationFrame(() => io.observe(s.box)); } }
      else { s.visible = false; sync(s); }
    });
    requestAnimationFrame(progress);
  }
  return { init, replay, pausaInicial };
})();
