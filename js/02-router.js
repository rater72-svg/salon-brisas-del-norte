/* =========================================================
   ENRUTADOR SPA (hash routing)
   ========================================================= */
const ROUTES = ['home','quienes-somos','paquetes','galeria','contacto','politicas','privacidad'];
const TITLES = { home:'Inicio', 'quienes-somos':'Quiénes somos', paquetes:'Paquetes', galeria:'Galería', contacto:'Contacto', politicas:'Políticas de Reserva y Uso', privacidad:'Política de Privacidad' };

function parseHash(){
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  return { route: ROUTES.includes(path) ? path : 'home', params: new URLSearchParams(query || '') };
}
function router(){
  const { route, params } = parseHash();
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.dataset.view === route));
  document.querySelectorAll('.main-nav a').forEach(a => {
    const on = a.dataset.route === route;
    a.classList.toggle('active', on);
    on ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current');
  });
  document.title = `${TITLES[route]} · Salón Brisas del Norte`;
  FX.replay(document.querySelector(`.view[data-view="${route}"]`));
  MG.replay(document.querySelector(`.view[data-view="${route}"]`));
  PK.replay(route);
  VID.replay(document.querySelector(`.view[data-view="${route}"]`));
  HIS.replay(document.querySelector(`.view[data-view="${route}"]`));
  closeMenu();
  if (route === 'contacto') applyContactParams(params);
  const target = params.get('s');
  if (target && document.querySelector(target)) {
    setTimeout(() => document.querySelector(target).scrollIntoView({behavior:'smooth'}), 50);
  } else {
    window.scrollTo(0, 0);
  }
}
window.addEventListener('hashchange', router);

/* Enlaces internos que hacen scroll a una sección dentro de Home */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-scroll]');
  if (a){ e.preventDefault(); const el = document.querySelector(a.dataset.scroll); el && el.scrollIntoView({behavior:'smooth'}); }
});

/* Menú hamburguesa */
const nav = document.getElementById('mainNav'), burger = document.getElementById('hamburger');
function closeMenu(){ nav.classList.remove('open'); burger.setAttribute('aria-expanded','false'); burger.setAttribute('aria-label','Abrir menú'); }
burger.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* Navegar a Contacto con paquete preseleccionado */
function goContact(pkgId, extra = {}){
  const q = new URLSearchParams({ paquete: pkgId, ...extra });
  location.hash = '#/contacto?' + q.toString();
}
