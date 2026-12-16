/* =========================================================
   GALERÍA Y LIGHTBOX
   ========================================================= */
let currentCat = 'all', lbList = [], lbIndex = 0, lastFocus = null;

function renderFilters(){
  const wrap = document.getElementById('filters');
  wrap.innerHTML = CATS.map(c => {
    const n = c.id === 'all' ? PHOTOS.length : PHOTOS.filter(p => p.cat === c.id).length;
    return `<button class="filter" data-cat="${c.id}" aria-pressed="${c.id === currentCat}">${c.label}<span class="count">(${n})</span></button>`;
  }).join('');
  wrap.onclick = e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    currentCat = b.dataset.cat;
    wrap.querySelectorAll('.filter').forEach(f => f.setAttribute('aria-pressed', f.dataset.cat === currentCat));
    renderGallery();
  };
}
function visibleIdx(){ return PHOTOS.map((p, i) => i).filter(i => currentCat === 'all' || PHOTOS[i].cat === currentCat); }
/* Carrusel: cada página es un collage de hasta 6 fotos, repartidas en partes iguales
   (25 fotos = 5 páginas de 5; 7 fotos = 4 + 3) para que no quede una página casi vacía. */
const POR_PAGINA = 6;
function paginar(lista){
  const n = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const base = Math.floor(lista.length / n), extra = lista.length % n, out = [];
  for (let p = 0, k = 0; p < n; p++) { const c = base + (p < extra ? 1 : 0); out.push(lista.slice(k, k + c)); k += c; }
  return out;
}
const GAL = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  let paginas = [], actual = 0, ticking = false, objetivo = null, soltar = 0;

  function pintar(){
    paginas = paginar(visibleIdx());
    const total = paginas.length;
    $('gTrack').innerHTML = paginas.map((fotos, p) => `
      <div class="g-page c${fotos.length}" role="group" aria-roledescription="diapositiva" aria-label="Página ${p + 1} de ${total}">${fotos.map((i, n) => `
        <button class="g-item fx-img" style="--d:${n * 80}ms" data-idx="${i}" aria-label="Ampliar foto: ${PHOTOS[i].title}">
          <img src="${PHOTOS[i].src}" alt="${PHOTOS[i].title}" loading="lazy">
          <span class="g-tag">${catLabel(PHOTOS[i].cat)}</span>
          <span class="g-cap">${PHOTOS[i].title}</span>
        </button>`).join('')}
      </div>`).join('');
    $('gDots').innerHTML = paginas.map((f, p) => `<button type="button" class="g-dot" data-page="${p}" aria-label="Ir a la página ${p + 1}"></button>`).join('');
    $('gNav').hidden = total < 2;
    actual = 0; $('gTrack').scrollLeft = 0;
    marcar();
    FX.watch([...$('gTrack').querySelectorAll('.g-item')]);
  }
  /* Deja usable solo la página visible: las otras no reciben el foco ni se leen */
  function marcar(){
    const total = paginas.length;
    [...$('gTrack').children].forEach((pg, p) => { pg.inert = p !== actual; });
    [...$('gDots').children].forEach((d, p) => d.setAttribute('aria-current', String(p === actual)));
    $('gPrev').disabled = actual === 0;
    $('gNext').disabled = actual >= total - 1;
    $('gCount').textContent = `Página ${actual + 1} de ${total}`;
  }
  function irA(p, inmediato){
    actual = Math.max(0, Math.min(paginas.length - 1, p));
    const t = $('gTrack'), suave = !inmediato && !reduce;
    /* mientras se desliza hacia la página elegida, no hacer caso de las posiciones intermedias */
    objetivo = suave ? actual : null;
    clearTimeout(soltar); if (suave) soltar = setTimeout(() => { objetivo = null; }, 1200);
    t.scrollTo({ left: actual * t.clientWidth, behavior: suave ? 'smooth' : 'auto' });
    marcar();
  }
  const paginaDe = foto => paginas.findIndex(f => f.includes(foto));
  /* Al deslizar con el dedo o el trackpad, la página actual sigue al desplazamiento */
  function alDesplazar(){
    ticking = false;
    const t = $('gTrack'), p = Math.round(t.scrollLeft / Math.max(1, t.clientWidth));
    if (objetivo !== null) { if (Math.abs(t.scrollLeft - objetivo * t.clientWidth) < 2) objetivo = null; return; }
    if (p !== actual && p >= 0 && p < paginas.length) { actual = p; marcar(); }
  }

  function init(){
    const t = $('gTrack');
    t.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(alDesplazar); } }, { passive: true });
    t.addEventListener('click', e => { const b = e.target.closest('[data-idx]'); if (b) openLightbox(visibleIdx(), +b.dataset.idx); });
    $('gPrev').addEventListener('click', () => irA(actual - 1));
    $('gNext').addEventListener('click', () => irA(actual + 1));
    $('gDots').addEventListener('click', e => { const d = e.target.closest('[data-page]'); if (d) irA(+d.dataset.page); });
    $('gallery').addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      irA(actual + (e.key === 'ArrowRight' ? 1 : -1));
      const nuevo = e.target.closest('.g-item') && $('gTrack').children[actual].querySelector('.g-item');
      if (nuevo) nuevo.focus({ preventScroll: true });
    });
    addEventListener('resize', () => { t.scrollLeft = actual * t.clientWidth; });
  }
  return { pintar, irA, paginaDe, init, get actual(){ return actual; }, get total(){ return paginas.length; } };
})();
function renderGallery(){ GAL.pintar(); }

const lb = document.getElementById('lightbox');
function openLightbox(list, photoIdx){
  lbList = list; lbIndex = Math.max(0, list.indexOf(photoIdx));
  lastFocus = document.activeElement;
  lb.classList.add('open'); document.body.style.overflow = 'hidden';
  showLb(); document.getElementById('lbClose').focus();
}
function closeLightbox(){
  lb.classList.remove('open'); document.body.style.overflow = '';
  const foto = lbList[lbIndex];
  if (lastFocus && lastFocus.closest && lastFocus.closest('#gallery') && GAL.paginaDe(foto) >= 0) {
    GAL.irA(GAL.paginaDe(foto), true);
    const b = document.querySelector(`#gTrack [data-idx="${foto}"]`);
    if (b) { b.focus({ preventScroll: true }); return; }
  }
  lastFocus && lastFocus.focus();
}
function showLb(){
  const p = PHOTOS[lbList[lbIndex]], img = document.getElementById('lbImg');
  delete img.dataset.failed;
  img.src = p.src; img.alt = p.title;
  document.getElementById('lbTitle').textContent = p.title;
  document.getElementById('lbDesc').textContent = `${catLabel(p.cat)} · ${p.desc}`;
  document.getElementById('lbCount').textContent = `${lbIndex + 1} / ${lbList.length}`;
}
function stepLb(d){ lbIndex = (lbIndex + d + lbList.length) % lbList.length; showLb(); }
document.getElementById('lbClose').onclick = closeLightbox;
document.getElementById('lbPrev').onclick = () => stepLb(-1);
document.getElementById('lbNext').onclick = () => stepLb(1);
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-stage')) closeLightbox(); });
document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') stepLb(-1);
  if (e.key === 'ArrowRight') stepLb(1);
  if (e.key === 'Tab'){
    const f = [...lb.querySelectorAll('button')], first = f[0], last = f[f.length-1];
    if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  }
});
/* Swipe */
let touchX = null;
lb.addEventListener('touchstart', e => touchX = e.touches[0].clientX, {passive:true});
lb.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1);
  touchX = null;
});
