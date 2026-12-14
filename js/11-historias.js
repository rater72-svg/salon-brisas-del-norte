/* =========================================================
   HISTORIAS DE CLIENTES (Galería · "Experiencias vividas")
   Cada historia: video vertical con vista previa al pasar el cursor,
   collage de fotos tipo polaroid y la reseña. Los círculos de arriba,
   el video, las fotos y el botón abren un visor tipo "historias".

   IMPORTANTE: estas historias son ILUSTRATIVAS. Cámbialas aquí por
   reseñas reales (con permiso del cliente) antes de publicar.
   `fotos` son posiciones en PHOTOS (js/01-datos.js); usa 3 por historia.
   ========================================================= */
const STORIES = [
  { evento:'Boda', icon:'i-heart', nombre:'Karla y José', fecha:'Febrero 2026',
    detalle:'120 invitados · Paquete Celebración', video:'assets/video/historia-boda',
    resena:'Queríamos casarnos con las montañas de fondo y así fue. La ceremonia en el jardín al atardecer y la cena bajo las luces del salón salieron tal como las soñamos. Nuestros invitados todavía nos hablan de la vista.',
    fotos:[16, 6, 12] },
  { evento:'Cumpleaños', icon:'i-spark', nombre:'Daniela Rivas', fecha:'Agosto 2026',
    detalle:'80 invitados · Paquete Celebración', video:'assets/video/historia-cumpleanos',
    resena:'Celebré mis 30 con mis amigas más cercanas y la pista no se vació en toda la noche. El equipo nos ayudó con la mesa de postres, y el confeti a medianoche fue el mejor momento de la fiesta.',
    fotos:[18, 4, 24] },
  { evento:'Corporativo', icon:'i-brief', nombre:'Lic. Roberto Menjívar', fecha:'Mayo 2026',
    detalle:'150 asistentes · Paquete Todo Incluido', video:'assets/video/historia-corporativo',
    resena:'Organizamos la convención anual de nuestro equipo y todo funcionó: audio, aire acondicionado y un menú de tres tiempos servido a tiempo. Que la gente saliera a la terraza a ver la sierra en los recesos fue un plus.',
    fotos:[15, 14, 3] },
  { evento:'Graduación', icon:'i-cap', nombre:'Familia Guardado', fecha:'Noviembre 2026',
    detalle:'110 invitados · Paquete Celebración', video:'assets/video/historia-graduacion',
    resena:'Celebramos la graduación de nuestra hija con la familia y sus compañeros de promoción. El brindis bajo las luces y las fotos con la sierra al atardecer quedaron hermosas, y la coordinadora estuvo pendiente de cada detalle.',
    fotos:[22, 11, 10] }
];

const HIS = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const PHOTO_MS = 5000, VIDEO_MAX = 12;           /* segundos máximos de video por historia */
  const wrap = document.getElementById('stories'), ringsEl = document.getElementById('storyRings');
  const sv = document.getElementById('storyViewer');
  const $ = s => sv.querySelector(s);
  const card = $('.sv-card'), stage = $('.sv-stage'), segsEl = $('.sv-segs'), pauseBtn = $('.sv-pause');
  const ico = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
  const small = src => src.replace('w=1400', 'w=640');
  const slidesOf = s => 1 + s.fotos.length;

  /* ---------- Render ---------- */
  function storyHTML(s, i){
    const fotos = s.fotos.map((p, n) => `
      <button class="polaroid" data-open="${i}" data-slide="${n + 1}" aria-label="Ver foto: ${PHOTOS[p].title}">
        <img src="${small(PHOTOS[p].src)}" alt="${PHOTOS[p].title}" loading="lazy">
        <span>${PHOTOS[p].title}</span>
      </button>`).join('');
    return `
    <article class="story" aria-labelledby="st-n-${i}">
      <div class="st-media">
        <button class="st-phone" data-open="${i}" aria-label="Ver la historia de ${s.nombre}">
          <video muted playsinline loop preload="none" poster="${s.video}-poster.webp" aria-hidden="true">
            <source src="${s.video}.mp4" type="video/mp4">
          </video>
          <span class="st-bars" aria-hidden="true">${'<i></i>'.repeat(slidesOf(s))}</span>
          <span class="st-badge">${ico(s.icon)}${s.evento}</span>
          <span class="st-play">${ICON_PLAY}Ver historia</span>
        </button>
        <div class="st-collage">${fotos}</div>
      </div>
      <div class="st-text">
        <span class="st-chip">${ico(s.icon)}${s.evento} · ${s.fecha}</span>
        <div class="st-stars" role="img" aria-label="5 de 5 estrellas">${ico('i-star').repeat(5)}</div>
        <blockquote class="st-quote">${s.resena}</blockquote>
        <p class="st-name" id="st-n-${i}">${s.nombre}</p>
        <p class="st-meta">${s.detalle}</p>
        <button class="btn btn-secondary st-open" data-open="${i}">${ICON_PLAY}Ver historia completa</button>
      </div>
    </article>`;
  }
  function render(){
    ringsEl.innerHTML = STORIES.map((s, i) => `
      <button class="st-ring" data-open="${i}" aria-label="Abrir historia: ${s.evento}, ${s.nombre}">
        <span class="st-ring-pic"><img src="${s.video}-poster.webp" alt=""></span>
        <span class="st-ring-label">${s.evento}</span>
      </button>`).join('');
    wrap.innerHTML = STORIES.map(storyHTML).join('');
    wrap.querySelectorAll('video').forEach(v => { v.muted = true; });
  }

  /* ---------- Vista previa en las tarjetas ---------- */
  const phones = () => [...wrap.querySelectorAll('.st-phone')];
  function preview(ph, on){
    const v = ph.querySelector('video');
    if (on && !sv.classList.contains('open') && !document.hidden) {
      v.preload = 'auto'; ph.classList.add('playing');
      const pr = v.play(); if (pr) pr.catch(() => {});
    } else { ph.classList.remove('playing'); if (!v.paused) v.pause(); }
  }
  function bindPreviews(){
    phones().forEach(ph => {
      const v = ph.querySelector('video'), bar = ph.querySelector('.st-bars i');
      v.addEventListener('timeupdate', () => { if (v.duration) bar.style.setProperty('--p', v.currentTime / v.duration); });
      if (canHover) {
        ph.addEventListener('mouseenter', () => preview(ph, true));
        ph.addEventListener('mouseleave', () => preview(ph, false));
        ph.addEventListener('focus', () => preview(ph, true));
        ph.addEventListener('blur', () => preview(ph, false));
      }
    });
    /* En pantallas táctiles (sin cursor) la vista previa corre sola mientras la tarjeta se ve */
    const touchIO = !canHover && !reduce && 'IntersectionObserver' in window &&
      new IntersectionObserver(es => es.forEach(e => preview(e.target, e.isIntersecting && e.intersectionRatio >= .6)), { threshold: [0, .6] });
    const revealIO = 'IntersectionObserver' in window && !reduce &&
      new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } }), { threshold: .2 });
    wrap.querySelectorAll('.story').forEach(st => revealIO ? revealIO.observe(st) : st.classList.add('in'));
    if (touchIO) phones().forEach(ph => touchIO.observe(ph));
  }

  /* ---------- Visor tipo historias ---------- */
  let cur = -1, slide = 0, elapsed = 0, last = 0, paused = false, held = false, raf = 0, opener = null;
  const video = () => stage.querySelector('.sv-slide video');
  const segs = () => [...segsEl.children];

  function build(i){
    const s = STORIES[i];
    stage.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
    stage.innerHTML = `
      <div class="sv-slide"><video muted playsinline preload="auto" poster="${s.video}-poster.webp"><source src="${s.video}.mp4" type="video/mp4"></video></div>` +
      s.fotos.map(p => `<div class="sv-slide"><img src="${PHOTOS[p].src}" alt="${PHOTOS[p].title}"></div>`).join('');
    video().muted = true;
    segsEl.innerHTML = '<span class="sv-seg"><i></i></span>'.repeat(slidesOf(s));
    $('.sv-avatar').src = `${s.video}-poster.webp`;
    $('.sv-name').textContent = s.nombre;
    $('.sv-meta').textContent = `${s.evento} · ${s.fecha}`;
    sv.setAttribute('aria-label', `Historia de ${s.nombre}`);
    ringsEl.children[i].classList.add('seen');
  }
  function show(i, n, dir){
    if (i !== cur) {
      build(i); cur = i;
      if (dir && !reduce) { card.classList.remove('enter-next', 'enter-prev'); void card.offsetWidth; card.classList.add('enter-' + dir); }
    }
    slide = n; elapsed = 0;
    const s = STORIES[cur], v = video();
    [...stage.children].forEach((el, k) => el.classList.toggle('on', k === n));
    segs().forEach((g, k) => {
      g.classList.toggle('done', k < n); g.classList.toggle('on', k === n);
      g.firstChild.style.width = k < n ? '100%' : '0%';
    });
    $('.sv-caption').innerHTML = n === 0
      ? `<q>${s.resena}</q><small>${s.detalle}</small>`
      : `<b>${PHOTOS[s.fotos[n - 1]].title}</b><small>${PHOTOS[s.fotos[n - 1]].desc}</small>`;
    if (n === 0) { v.currentTime = 0; if (!paused) { const pr = v.play(); if (pr) pr.catch(() => {}); } }
    else if (!v.paused) v.pause();
  }
  function progress(){
    if (slide === 0) {
      const v = video(), dur = Math.min(v.duration || VIDEO_MAX, VIDEO_MAX);
      return Math.min(v.currentTime / dur, 1);
    }
    return Math.min(elapsed / PHOTO_MS, 1);
  }
  function loop(now){
    if (!sv.classList.contains('open')) return;
    const dt = now - (last || now); last = now;
    if (!paused && !held) {
      if (slide > 0) elapsed += dt;
      const v = video();
      if (slide === 0 ? (v.ended || v.currentTime >= VIDEO_MAX) : elapsed >= PHOTO_MS) next();
    }
    const g = segs()[slide]; if (g) g.firstChild.style.width = (progress() * 100) + '%';
    raf = requestAnimationFrame(loop);
  }
  function next(){
    if (slide < slidesOf(STORIES[cur]) - 1) show(cur, slide + 1);
    else if (cur < STORIES.length - 1) show(cur + 1, 0, 'next');
    else close();
  }
  function prev(){
    if (slide > 0) show(cur, slide - 1);
    else if (cur > 0) show(cur - 1, 0, 'prev');
    else show(cur, 0);
  }
  function setPaused(p){
    paused = p;
    sv.classList.toggle('paused', p);
    pauseBtn.setAttribute('aria-pressed', String(p));
    pauseBtn.setAttribute('aria-label', p ? 'Reanudar historia' : 'Pausar historia');
    pauseBtn.innerHTML = p ? ICON_PLAY : ICON_PAUSE;
    const v = video();
    if (slide === 0 && v) { if (p || held) v.pause(); else { const pr = v.play(); if (pr) pr.catch(() => {}); } }
  }
  function open(i, n = 0, from){
    opener = from || document.activeElement;
    phones().forEach(ph => preview(ph, false));
    cur = -1; paused = false; held = false;
    sv.classList.add('open'); document.body.style.overflow = 'hidden';
    setPaused(false);
    show(i, n);
    last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    $('.sv-close').focus();
  }
  function close(){
    if (!sv.classList.contains('open')) return;
    sv.classList.remove('open', 'paused'); document.body.style.overflow = '';
    cancelAnimationFrame(raf);
    stage.querySelectorAll('video').forEach(v => v.pause());
    opener && opener.focus && opener.focus();
  }

  function bindViewer(){
    document.querySelector('.stories-sec').addEventListener('click', e => {
      const b = e.target.closest('[data-open]'); if (!b) return;
      open(+b.dataset.open, +(b.dataset.slide || 0), b);
    });
    $('.sv-close').onclick = close;
    pauseBtn.onclick = () => setPaused(!paused);
    $('.sv-prev-story').onclick = () => cur > 0 ? show(cur - 1, 0, 'prev') : show(0, 0);
    $('.sv-next-story').onclick = () => cur < STORIES.length - 1 ? show(cur + 1, 0, 'next') : close();
    sv.addEventListener('click', e => { if (e.target === sv) close(); });
    /* Toques: izquierda = anterior, derecha = siguiente; mantener presionado = pausa */
    let holdT = 0, wasHeld = false;
    sv.querySelectorAll('.sv-tap').forEach(z => {
      z.addEventListener('pointerdown', () => { wasHeld = false; holdT = setTimeout(() => { held = wasHeld = true; setPaused(paused); }, 220); });
      const up = () => { clearTimeout(holdT); if (held) { held = false; setPaused(paused); } };
      z.addEventListener('pointerup', up); z.addEventListener('pointerleave', up); z.addEventListener('pointercancel', up);
      z.addEventListener('click', () => { if (wasHeld) return; z.classList.contains('sv-tap-prev') ? prev() : next(); });
    });
    document.addEventListener('keydown', e => {
      if (!sv.classList.contains('open')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); setPaused(!paused); }
      else if (e.key === 'Tab') {                       /* el foco no sale del visor */
        const f = [...sv.querySelectorAll('button')].filter(b => b.offsetParent);
        const k = f.indexOf(document.activeElement);
        if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { const v = sv.classList.contains('open') && video(); if (v) v.pause(); phones().forEach(ph => preview(ph, false)); }
      else if (sv.classList.contains('open')) setPaused(paused);
    });
  }

  function init(){
    if (!wrap || !sv) return;
    render(); bindPreviews(); bindViewer();
  }
  /* Al salir de la Galería se cierra el visor y se detienen las vistas previas */
  function replay(view){
    if (!wrap || (view && view.dataset.view === 'galeria')) return;
    close(); phones().forEach(ph => preview(ph, false));
  }
  return { init, replay, open, close };
})();
