// Pruebas de los efectos gráficos (títulos e imágenes).
// Pegar en la consola con index.html abierto. Devuelve {ok, fallos}.
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const norm = t => t.replace(/\s+/g, ' ').trim();
  document.documentElement.style.scrollBehavior = 'auto';

  ck(document.documentElement.classList.contains('fx'), 'clase fx en <html>');

  // Títulos divididos en palabras sin cambiar el texto
  location.hash = '#/home'; await w(200);
  const h1 = $('[data-view=home] h1');
  ck(h1.querySelectorAll('.w').length >= 6, 'h1 de Home dividido en palabras');
  ck(norm(h1.textContent) === 'Celebra con la brisa de las montañas', 'texto del h1 intacto: ' + norm(h1.textContent));

  // Colores: palabra resaltada azul, palabras normales oscuras
  const pk = [...document.querySelectorAll('.band-ice h2.t-bold')][0];
  const hl = pk.querySelector(':scope > span:not(.w)');
  const plain = pk.querySelector(':scope > .w');
  ck(hl && getComputedStyle(hl).color === 'rgb(0, 62, 143)', 'resaltado en #003E8F');
  ck(plain && getComputedStyle(plain).color === 'rgb(20, 36, 58)', 'palabra normal en #14243A');
  const dark = $('.band-dark h2.t-bold > span:not(.w)');
  ck(dark && getComputedStyle(dark).color === 'rgb(255, 212, 130)', 'resaltado en banda oscura #FFD482');

  // Animación al entrar en pantalla (y al cambiar de vista)
  await w(1400);
  ck(h1.classList.contains('in'), 'h1 de Home animado (.in)');
  location.hash = '#/paquetes'; await w(1400);
  ck($('[data-view=paquetes] h1').classList.contains('in'), 'h1 de Paquetes animado al entrar');

  // Imágenes
  location.hash = '#/home'; await w(300);
  ck(getComputedStyle($('#heroGrid .hero-main img')).animationName === 'kenburns', 'zoom lento en la foto del hero');
  // La foto con marco (carga diferida) debe cargarse pese al efecto de revelado
  await w(1500);
  const ov = $('#heroGrid .hero-over img');
  ck(ov.complete && (ov.naturalWidth > 0 || ov.dataset.failed), 'foto con marco cargada (carga diferida)');
  location.hash = '#/galeria'; await w(1600);
  const first = $('.g-item');
  ck(first.classList.contains('fx-img') && first.classList.contains('in'), 'foto de galería revelada');
  $('[data-cat="exterior"]').click(); await w(1600);
  const items = [...document.querySelectorAll('.g-item')];
  ck(items.filter(g => g.getBoundingClientRect().top < innerHeight * 0.8).every(g => g.classList.contains('in')), 'fotos filtradas visibles se revelan');
  items[items.length - 1].scrollIntoView(); await w(1600);
  ck(items[items.length - 1].classList.contains('in'), 'la última foto se revela al hacer scroll');

  // Movimiento reducido respetado
  const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } })
    .filter(r => r.media && r.media.mediaText.includes('prefers-reduced-motion')).map(r => r.cssText).join(' ');
  ck(css.includes('.fx'), 'regla de movimiento reducido para los efectos');

  location.hash = '#/home';
  return { ok: fallos.length === 0, fallos };
})()
