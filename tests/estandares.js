// Nuestros estándares: panel azul con tres tarjetas e íconos
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const lum = c => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  location.hash = '#/quienes-somos'; await w(500);
  const sec = document.querySelector('[data-view="quienes-somos"] .standards');
  ck(sec, 'falta la sección de estándares'); if (!sec) return { ok: false, fallos };
  sec.scrollIntoView({ block: 'center', behavior: 'instant' }); await w(1600);

  ck(/gradient/.test(getComputedStyle(sec).backgroundImage), 'el panel tiene fondo azul degradado');
  ck(sec.querySelector('h2') && /cuidamos/.test(sec.querySelector('h2').textContent), 'el panel tiene título propio');
  const items = [...sec.querySelectorAll('.ed-rows > li')];
  ck(items.length === 3, 'tres estándares: ' + items.length);
  const iconos = items.map(li => li.querySelector('.std-ic svg use'));
  ck(iconos.every(u => u && document.querySelector(u.getAttribute('href'))), 'cada estándar tiene un ícono del sprite del sitio');
  ck(new Set(iconos.map(u => u && u.getAttribute('href'))).size === 3, 'los tres íconos son distintos');
  ck(items.every(li => li.querySelector('.std-ic svg').getAttribute('aria-hidden') === 'true'), 'los íconos son decorativos para lectores de pantalla');
  ck(getComputedStyle(items[0].querySelector('.std-ic')).backgroundColor === 'rgb(255, 212, 130)', 'el ícono va sobre dorado');

  // Contraste sobre el azul del panel (se mide contra el color más claro del degradado: el azul de la marca)
  const azul = 'rgb(0, 62, 143)';
  const h3 = items[0].querySelector('h3'), p = items[0].querySelector('p');
  ck(contraste(getComputedStyle(h3).color, azul) >= 4.5, 'título de tarjeta legible sobre el azul');
  ck(contraste(getComputedStyle(p).color, azul) >= 4.5, 'texto de tarjeta legible sobre el azul');

  // Escritorio: tres columnas lado a lado
  if (innerWidth > 860) {
    const tops = items.map(li => Math.round(li.getBoundingClientRect().top));
    ck(new Set(tops).size === 1, 'en escritorio las tarjetas van en una fila');
  }
  ck(items.every(li => getComputedStyle(li).opacity === '1'), 'las tarjetas terminan visibles tras la animación de entrada');
  return { ok: fallos.length === 0, fallos };
})();
