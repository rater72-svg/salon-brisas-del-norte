// Galería en carrusel de páginas de collage
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const filtro = async cat => { $(`[data-cat="${cat}"]`).click(); await w(150); };
  const paginas = () => $$('#gTrack > .g-page');
  const tecla = (el, key) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

  location.hash = '#/galeria'; await w(700);
  await filtro('all');

  // Todas las fotos, repartidas en partes iguales
  ck($$('#gallery .g-item').length === PHOTOS.length, 'el carrusel tiene todas las fotos: ' + $$('#gallery .g-item').length);
  const cuentas = paginas().map(p => p.children.length);
  ck(cuentas.every(n => n >= 1 && n <= 6), 'cada página tiene de 1 a 6 fotos: ' + cuentas.join(','));
  ck(Math.max(...cuentas) - Math.min(...cuentas) <= 1, 'las páginas están parejas: ' + cuentas.join(','));
  ck(paginas().every(p => p.classList.contains('c' + p.children.length)), 'cada página usa el collage de su cantidad de fotos');
  ck(!$('#gNav').hidden, 'con varias páginas se ven los controles');
  ck($$('#gDots .g-dot').length === paginas().length, 'un punto por página');
  ck($('#gCount').textContent === `Página 1 de ${paginas().length}`, 'contador: ' + $('#gCount').textContent);
  ck($('#gPrev').disabled && !$('#gNext').disabled, 'en la primera página, «anterior» desactivado');
  ck(paginas().every((p, i) => p.inert === (i !== 0)), 'solo la página visible es usable');

  // Collage: tamaños distintos y nada se sale de la página
  const p1 = paginas()[0], r1 = p1.getBoundingClientRect();
  const tam = new Set([...p1.children].map(b => { const r = b.getBoundingClientRect(); return Math.round(r.width / 20) + 'x' + Math.round(r.height / 20); }));
  ck(tam.size >= 3, 'la página es un collage con 3+ tamaños: ' + [...tam].join(' '));
  ck([...p1.children].every(b => { const r = b.getBoundingClientRect(); return r.left >= r1.left - 1 && r.right <= r1.right + 1 && r.top >= r1.top - 1 && r.bottom <= r1.bottom + 1; }),
     'ninguna foto se sale de su página');
  ck(Math.abs(p1.getBoundingClientRect().width - $('#gTrack').clientWidth) < 2, 'cada página ocupa todo el ancho');

  // Flechas y puntos
  $('#gNext').click(); await w(900);
  ck($('#gCount').textContent.startsWith('Página 2 de'), 'flecha siguiente lleva a la página 2: ' + $('#gCount').textContent);
  ck(Math.abs($('#gTrack').scrollLeft - $('#gTrack').clientWidth) < 4, 'el carrusel se desplazó una página');
  ck(paginas()[1].inert === false && paginas()[0].inert === true, 'la página 2 queda usable y la 1 no');
  ck($$('#gDots .g-dot')[1].getAttribute('aria-current') === 'true', 'el punto 2 queda marcado');
  const ultimo = paginas().length - 1;
  $$('#gDots .g-dot')[ultimo].click(); await w(1100);
  ck(GAL.actual === ultimo && $('#gNext').disabled, 'el último punto lleva a la última página y desactiva «siguiente»');
  $('#gPrev').click(); await w(900);
  ck(GAL.actual === ultimo - 1, 'flecha anterior retrocede');

  // Teclado: las flechas pasan de página y el foco sigue en una foto
  GAL.irA(0, true); await w(100);
  paginas()[0].querySelector('.g-item').focus();
  tecla(document.activeElement, 'ArrowRight'); await w(900);
  ck(GAL.actual === 1, 'la flecha derecha del teclado pasa a la página 2');
  ck(document.activeElement === paginas()[1].querySelector('.g-item'), 'el foco pasa a la primera foto de la página 2');

  // Visor: al cerrar, el carrusel queda en la página de la última foto vista
  GAL.irA(0, true); await w(100);
  const primera = paginas()[0].querySelector('.g-item'); primera.focus(); primera.click(); await w(350);
  const saltos = paginas()[0].children.length;
  for (let i = 0; i < saltos; i++) $('#lbNext').click();
  tecla(document, 'Escape'); await w(350);
  ck(GAL.actual === 1, 'tras ver una foto de la página 2 en el visor, el carrusel queda en la página 2');
  ck(document.activeElement === paginas()[1].querySelector('.g-item'), 'el foco vuelve a esa foto');

  // Filtros
  await filtro('noche');
  ck(paginas().length === 1 && paginas()[0].classList.contains('c6') && $('#gNav').hidden, 'filtro con 6 fotos: una página, sin controles');
  const cat7 = CATS.find(c => c.id !== 'all' && PHOTOS.filter(p => p.cat === c.id).length === 7);
  if (cat7) {
    await filtro(cat7.id);
    ck(paginas().map(p => p.children.length).join('+') === '4+3', 'filtro con 7 fotos: páginas de 4 y 3');
    ck(GAL.actual === 0 && $('#gTrack').scrollLeft === 0, 'al filtrar vuelve a la página 1');
  }
  await filtro('all');
  return { ok: fallos.length === 0, fallos };
})();
