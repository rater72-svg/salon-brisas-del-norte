// Intro: foto azul que el cursor revela a color con una máscara líquida; Entrar, scroll, teclas o 8 s
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const cerrada = async () => { for (let i = 0; i < 30 && $('#intro'); i++) await w(100); return !$('#intro'); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return { ok: true, fallos, nota: 'movimiento reducido: sin intro' };

  location.hash = '#/home'; await w(200);
  MG.playIntro(); await w(1600);
  const intro = $('#intro');
  ck(intro, 'la intro aparece'); if (!intro) return { ok: false, fallos };

  // Capas: misma foto abajo (azul) y arriba (a color, con máscara)
  const base = $('#intro .intro-base'), img = $('#intro .intro-color image');
  ck(base && img && base.getAttribute('src') === img.getAttribute('href'), 'la foto de abajo y la de color son la misma imagen');
  ck(/grayscale\(1\)/.test(getComputedStyle(base).filter), 'la foto de abajo va sin color (tono azul de la marca)');
  ck(img && img.getAttribute('mask') === 'url(#introMascara)' && $('#introGotas').getAttribute('filter') === 'url(#introGoo)', 'la foto a color se ve solo dentro de la máscara líquida');
  const gotas = [...document.querySelectorAll('#introGotas circle:not(.orbita)')];
  ck(gotas.length >= 6, 'la máscara tiene varias gotas que forman la estela: ' + gotas.length);
  ck(gotas.every(c => parseFloat(c.getAttribute('r')) > 0), 'las gotas crecieron al abrir la intro');
  const radios = gotas.map(c => parseFloat(c.getAttribute('r')));
  ck(radios.every((r, i) => !i || r <= radios[i - 1]), 'la estela se afina hacia la cola');
  ck(document.querySelectorAll('#introGotas circle.orbita').length === 3, 'gotas que ondulan el borde de la mancha');

  // Sigue al cursor
  intro.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 200, clientY: 180 }));
  await w(900);
  const g0 = gotas[0];
  const d = Math.hypot(parseFloat(g0.getAttribute('cx')) - 200, parseFloat(g0.getAttribute('cy')) - 180);
  ck(d < 25, 'la mancha llega al cursor (distancia ' + d.toFixed(0) + ' px)');
  const cola = gotas[gotas.length - 1];
  intro.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: innerWidth - 200, clientY: innerHeight - 180 }));
  await w(120);
  ck(Math.hypot(parseFloat(cola.getAttribute('cx')) - parseFloat(g0.getAttribute('cx')), parseFloat(cola.getAttribute('cy')) - parseFloat(g0.getAttribute('cy'))) > 20, 'al moverse rápido, la cola queda atrás (estela)');

  // Textos y botones
  const entrar = $('#introEnter');
  ck(entrar && getComputedStyle(entrar).opacity === '1', 'el botón Entrar se ve');
  ck($('#intro .intro-pista') && /cursor|dedo/.test($('#intro .intro-pista').textContent), 'una pista invita a mover el cursor');
  ck($('#intro .intro-img') && $('#introSkip'), 'siguen el logo y «Saltar intro»');

  // Formas de salir
  entrar.click();
  ck(await cerrada(), 'Entrar cierra la intro');
  ck(sessionStorage.getItem('introVista') === '1' && !document.documentElement.classList.contains('intro-on'), 'al cerrar se libera el sitio y queda marcada como vista');
  MG.playIntro(); await w(300);
  $('#intro').dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: 120 }));
  ck(await cerrada(), 'hacer scroll cierra la intro');
  MG.playIntro(); await w(300);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  ck(await cerrada(), 'la flecha abajo cierra la intro');
  MG.playIntro(); await w(300);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  ck(await cerrada(), 'Esc cierra la intro');

  // Sola a los 8 s
  MG.playIntro(); await w(7500);
  ck(!!$('#intro'), 'antes de los 8 s la intro sigue');
  for (let i = 0; i < 25 && $('#intro'); i++) await w(100);
  ck(!$('#intro'), 'a los 8 s la intro se va sola');
  return { ok: fallos.length === 0, fallos };
})();
