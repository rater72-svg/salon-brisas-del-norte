/* =========================================================
   PAQUETES
   ========================================================= */
function renderPackages(){
  const ico = id => `<svg><use href="#${id}"/></svg>`;
  document.getElementById('pkgGrid').innerHTML = PACKAGES.map((p, i) => `
    <article class="pkg ${p.tier}" aria-label="${p.name}">
      <span class="pkg-glare" aria-hidden="true"></span>
      ${p.popular ? '<span class="badge">★ El más popular</span>' : ''}
      <span class="tag">${p.tag}</span>
      <h3>${p.name}</h3>
      <p class="muted" style="margin:0">${p.desc}</p>
      <div class="price t-bold"><span class="pkg-amount" data-value="${p.price}">${money(p.price)}</span> <small>USD</small></div>
      <div class="specs">
        <span class="spec">${ico('i-users')}Hasta ${p.guests} invitados</span>
        <span class="spec">${ico('i-clock')}${p.hours} horas</span>
      </div>
      <ul>${p.items.map(it => `<li>${ico('i-check')}<span>${it}</span></li>`).join('')}</ul>
      <button class="btn btn-primary btn-block" data-quote="${p.id}">Cotizar este paquete</button>
    </article>`).join('');
}
