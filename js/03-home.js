/* =========================================================
   INICIO
   ========================================================= */
function renderHeroGrid(){
  const grid = document.getElementById('heroGrid');
  const main = PHOTOS[0], over = PHOTOS[3], top = PHOTOS[1];
  grid.innerHTML = `
    <button type="button" class="hero-main fx-img" data-photo="0" aria-label="Ver foto: ${main.title}">
      <img src="${main.src}" alt="${main.title}"></button>
    <span class="hero-caption">Chalatenango · desde 2019</span>
    <a class="show-all" href="#/galeria"><svg width="16" height="16"><use href="#i-grid"/></svg>Ver galería</a>
    <button type="button" class="hero-over framed fx-img" style="--d:450ms" data-parallax="0.12" data-photo="3" aria-label="Ver foto: ${over.title}">
      <img src="${over.src}" alt="${over.title}" loading="lazy"></button>
    <button type="button" class="hero-top framed fx-img" style="--d:650ms" data-parallax="0.06" data-photo="1" aria-label="Ver foto: ${top.title}">
      <img src="${top.src}" alt="${top.title}" loading="lazy"></button>`;
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-photo]');
    if (b) openLightbox(PHOTOS.map((_, i) => i), +b.dataset.photo);
  });
}

const MOMENTS = [13, 6, 17, 16, 22, 4];
function renderMoments(){
  const m = document.getElementById('moments');
  m.innerHTML = MOMENTS.map((i, n) => `
    <button type="button" class="mo-item mo-${n + 1} fx-img" style="--d:${n * 90}ms" data-idx="${i}" aria-label="Ampliar foto: ${PHOTOS[i].title}">
      <img src="${PHOTOS[i].src}" alt="${PHOTOS[i].title}" loading="lazy">
      <span class="mo-cap">${PHOTOS[i].title}</span>
    </button>`).join('');
  m.onclick = e => {
    const b = e.target.closest('[data-idx]');
    if (b) openLightbox(MOMENTS, +b.dataset.idx);
  };
}

function renderMiniPkgs(){
  document.getElementById('miniPkgs').innerHTML = PACKAGES.map(p => `
    <article class="mini-pkg ${p.popular ? 'pop' : ''}">
      <span class="mp-tag">${p.popular ? '★ Más popular' : p.tag}</span>
      <h3>${p.name}</h3>
      <div class="price">${money(p.price)}</div>
      <p class="muted">USD · hasta ${p.guests} invitados · ${p.hours} horas</p>
      <button class="btn ${p.popular ? 'btn-primary' : 'btn-secondary'} btn-block" data-quote="${p.id}">Cotizar este paquete</button>
    </article>`).join('');
}

function initQuickQuote(){}

/* Botones Cotizar */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-quote]');
  if (b) goContact(b.dataset.quote);
});

/* Reseñas: una foto abierta a la vez; se abre al tocarla o al pasar el cursor */
function initReviews(){
  const paneles = [...document.querySelectorAll('#revFotos .rev-panel')];
  const abrir = panel => paneles.forEach(p => {
    const on = p === panel;
    p.classList.toggle('on', on);
    p.querySelector('blockquote').inert = !on;
    p.querySelector('button').setAttribute('aria-expanded', on);
  });
  const conCursor = matchMedia('(hover:hover)').matches;
  paneles.forEach(p => {
    p.querySelector('button').addEventListener('click', () => abrir(p));
    if (conCursor) p.addEventListener('mouseenter', () => abrir(p));
  });
  abrir(paneles[0]);
}
