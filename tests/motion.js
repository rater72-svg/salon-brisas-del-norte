// Pruebas de motion graphics (Anime.js): intro de portada y montañas SVG.
// Uso: correr una vez; si devuelve {fase:'recargando'}, esperar ~5 s y correr de nuevo.
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);

  // Fase 1: forzar una carga "nueva" (sin la marca de intro ya vista)
  if (!sessionStorage.getItem('mgTest')) {
    sessionStorage.removeItem('introVista');
    sessionStorage.setItem('mgTest', '1');
    location.hash = '#/home'; location.reload();
    return { fase: 'recargando' };
  }
  sessionStorage.removeItem('mgTest');
  for (let i = 0; i < 40 && $('#intro'); i++) await w(150);  // esperar a que termine la intro
  await w(900);

  ck(typeof anime === 'function', 'Anime.js cargado');
  // La intro ya terminó (corrió al cargar) y quedó marcada como vista
  ck(!$('#intro'), 'la intro se retira al terminar');
  ck(sessionStorage.getItem('introVista') === '1', 'intro marcada como vista en la sesión');
  ck(!document.documentElement.classList.contains('intro-on'), 'scroll liberado tras la intro');
  ck($('[data-view=home] h1').classList.contains('in'), 'título del hero animado tras la intro');

  // Montañas SVG
  const ridges = [...document.querySelectorAll('.ridge')];
  ck(ridges.length >= 3, 'al menos 3 franjas de montañas: ' + ridges.length);
  ck(ridges.every(r => r.querySelectorAll('svg .r-layer').length === 3 && r.querySelector('svg .r-line')), 'cada franja con 3 capas y una línea');
  document.documentElement.style.scrollBehavior = 'auto';
  const homeRidge = $('[data-view=home] .ridge');
  homeRidge.scrollIntoView({ block: 'center' }); await w(2600);
  ck(homeRidge.classList.contains('drawn'), 'franja de Home animada al entrar');
  const line = homeRidge.querySelector('.r-line');
  ck(Math.abs(parseFloat(getComputedStyle(line).strokeDashoffset) || 0) < 1, 'línea de la cordillera dibujada por completo');
  // Parallax por capa
  const t1 = homeRidge.querySelector('[data-depth]').style.transform;
  window.scrollBy(0, 120);
  for (let i = 0; i < 20 && homeRidge.querySelector('[data-depth]').style.transform === t1; i++) await w(100);
  ck(homeRidge.querySelector('[data-depth]').style.transform !== t1, 'capas con parallax al hacer scroll');

  // Al volver a la vista, la franja se vuelve a animar
  location.hash = '#/quienes-somos'; await w(300);
  const qs = $('[data-view=quienes-somos] .ridge');
  qs.scrollIntoView({ block: 'center' }); await w(2600);
  ck(qs.classList.contains('drawn'), 'franja de Quienes Somos animada');

  // Saltar intro: con la intro forzada, el botón la quita al instante
  ck(typeof MG === 'object' && typeof MG.playIntro === 'function', 'MG.playIntro disponible');
  location.hash = '#/home'; await w(200);
  MG.playIntro(); await w(200);
  ck(!!$('#intro'), 'intro visible al reproducirla');
  $('#introSkip').click();
  for (let i = 0; i < 30 && $('#intro'); i++) await w(100);
  ck(!$('#intro'), 'botón Saltar intro la cierra');

  return { ok: fallos.length === 0, fallos };
})()
