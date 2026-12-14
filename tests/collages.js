// Más imágenes y nuevos collages. Devuelve {ok, fallos}.
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  document.documentElement.style.scrollBehavior = 'auto';

  // Banco de fotos
  ck(PHOTOS.length >= 24, 'al menos 24 fotos: ' + PHOTOS.length);
  ck(new Set(PHOTOS.map(p => p.src)).size === PHOTOS.length, 'sin fotos repetidas');
  for (const c of ['salon', 'deco', 'exterior', 'noche'])
    ck(PHOTOS.filter(p => p.cat === c).length >= 6, 'categoría ' + c + ' con 6+ fotos');

  // Home: portada con 3 fotos superpuestas
  location.hash = '#/home'; await w(300);
  ck($$('#heroGrid [data-photo] img').length === 3, 'portada con 3 fotos');

  // Home: collage "Momentos" (bento de 6) que abre el lightbox
  const mom = $$('#moments .mo-item');
  ck(mom.length === 6, 'collage Momentos con 6 fotos: ' + mom.length);
  if (mom.length) {
    const sizes = new Set(mom.map(m => { const r = m.getBoundingClientRect(); return Math.round(r.width / 10) + 'x' + Math.round(r.height / 10); }));
    ck(sizes.size >= 3, 'Momentos usa 3+ tamaños de recuadro: ' + [...sizes]);
    mom[0].click(); await w(250);
    ck($('#lightbox') && getComputedStyle($('#lightbox')).display !== 'none', 'Momentos abre el lightbox');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await w(150);
  }

  // Quiénes Somos: collage de 3 fotos
  location.hash = '#/quienes-somos'; await w(300);
  ck($$('.about-collage img').length === 3, 'Quiénes Somos con collage de 3 fotos');

  // Galería: bento con tamaños variados y todas las fotos
  location.hash = '#/galeria'; await w(400);
  const items = $$('#gallery .g-item, .gallery .g-item');
  ck(items.length === PHOTOS.length, 'galería muestra todas: ' + items.length);
  const gs = new Set(items.map(i => { const r = i.getBoundingClientRect(); return Math.round(r.width / 20) + 'x' + Math.round(r.height / 20); }));
  ck(gs.size >= 3, 'galería con 3+ formatos de recuadro: ' + [...gs]);

  ck(document.documentElement.scrollWidth <= innerWidth, 'sin desbordamiento horizontal');
  location.hash = '#/home';
  return { ok: fallos.length === 0, fallos };
})()
