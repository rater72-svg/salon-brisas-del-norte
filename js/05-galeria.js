/* =========================================================
   GALERÍA + LIGHTBOX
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
function renderGallery(){
  const g = document.getElementById('gallery');
  g.innerHTML = visibleIdx().map((i, n) => `
    <button class="g-item fx-img" style="--d:${(n % 6) * 80}ms" data-idx="${i}" aria-label="Ampliar foto: ${PHOTOS[i].title}">
      <img src="${PHOTOS[i].src}" alt="${PHOTOS[i].title}" loading="lazy">
      <span class="g-tag">${catLabel(PHOTOS[i].cat)}</span>
      <span class="g-cap">${PHOTOS[i].title}</span>
    </button>`).join('');
  g.onclick = e => {
    const b = e.target.closest('[data-idx]');
    if (b) openLightbox(visibleIdx(), +b.dataset.idx);
  };
  FX.watch([...g.children]);
}

const lb = document.getElementById('lightbox');
function openLightbox(list, photoIdx){
  lbList = list; lbIndex = Math.max(0, list.indexOf(photoIdx));
  lastFocus = document.activeElement;
  lb.classList.add('open'); document.body.style.overflow = 'hidden';
  showLb(); document.getElementById('lbClose').focus();
}
function closeLightbox(){
  lb.classList.remove('open'); document.body.style.overflow = '';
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
  if (e.key === 'Tab'){ /* Mantiene el foco dentro del visor */
    const f = [...lb.querySelectorAll('button')], first = f[0], last = f[f.length-1];
    if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  }
});
/* Gesto swipe en móvil */
let touchX = null;
lb.addEventListener('touchstart', e => touchX = e.touches[0].clientX, {passive:true});
lb.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1);
  touchX = null;
});
