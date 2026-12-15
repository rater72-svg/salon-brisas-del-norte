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

/* Cotización rápida */
function initQuickQuote(){
  const sel = document.getElementById('qqPkg'), guests = document.getElementById('qqGuests'),
        date = document.getElementById('qqDate'), lines = document.getElementById('qqLines'),
        warn = document.getElementById('qqWarn'), from = document.getElementById('qqFrom');
  sel.innerHTML = PACKAGES.map(p => `<option value="${p.id}">${p.name} · ${money(p.price)}</option>`).join('');
  sel.value = 'celebracion';
  date.min = tomorrowISO();

  let subio = false;
  guests.addEventListener('input', update);
  sel.addEventListener('change', () => { subio = false; update(); });
  ['input', 'change'].forEach(t => date.addEventListener(t, update));
  CAL.onChange(update);

  function update(){
    const g = +guests.value || 0, t = tarifa(sel.value, g);
    if (t.cambio){ sel.value = t.p.id; subio = true; }
    const p = pkgById(sel.value), menor = PACKAGES[PACKAGES.indexOf(p) - 1];
    if (!menor || g <= menor.cotizarHasta) subio = false;
    const pendiente = tarifa(p.id, g).pendiente, sinPrecio = pendiente || t.excede;
    const pend = t => `<span class="qq-pend">${t}</span>`;
    from.textContent = t.excede ? '—' : pendiente ? 'Por cotizar' : money(p.price);
    from.nextElementSibling.hidden = sinPrecio;
    const deposit = Math.round(p.price * 0.3);
    lines.innerHTML = `
      <div><span>${p.name}</span><span>${t.excede ? pend('—') : pendiente ? pend('Por cotizar') : money(p.price)}</span></div>
      <div><span>${p.hours} horas · hasta ${p.guests} invitados</span><span></span></div>
      <div><span>Anticipo para apartar (30 %)</span><span>${sinPrecio ? pend('—') : money(deposit)}</span></div>
      <div class="total"><span>Total referencial</span><span>${t.excede ? pend('—') : pendiente ? pend('Pendiente de cotización') : money(p.price) + ' USD'}</span></div>`;
    const avisos = [];
    if (date.value && CAL.isBooked(date.value)) avisos.push('Esa fecha ya está reservada. Elige otra o revisa el calendario en Contacto.');
    else if (g > MAX_INVITADOS) avisos.push('La capacidad máxima del salón es de 200 invitados.');
    else {
      if (subio) avisos.push(`Con ${g} invitados te corresponde el ${p.name}.`);
      if (pendiente) avisos.push(`Con ${g} invitados te enviaremos una cotización a la medida.`);
    }
    warn.style.display = avisos.length ? 'block' : 'none';
    warn.innerHTML = avisos.map(a => `<span>${a}</span>`).join(' ');
  }
  update();

  document.getElementById('quickQuote').addEventListener('submit', e => {
    e.preventDefault();
    const g = +guests.value;
    if (!Number.isInteger(g) || g < 1 || g > 200){ toast('Indica entre 1 y 200 invitados.'); guests.focus(); return; }
    if (date.value && CAL.isBooked(date.value)){ toast('Esa fecha ya está reservada.'); date.focus(); return; }
    const extra = { invitados: g, evento: document.getElementById('qqType').value };
    if (date.value) extra.fecha = date.value;
    goContact(sel.value, extra);
  });
}

/* Botones Cotizar */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-quote]');
  if (b) goContact(b.dataset.quote);
});
