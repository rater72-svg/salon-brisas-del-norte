// Tarjetas de paquetes
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  document.documentElement.style.scrollBehavior = 'auto';

  location.hash = '#/home'; await w(200);
  location.hash = '#/paquetes'; await w(350);
  const amounts = () => $$('#pkgGrid .pkg-amount').map(a => a.textContent.trim());
  const early = amounts();
  ck(early.length === 3, 'tres precios animables (.pkg-amount)');
  ck(early[2] !== '$2,950', 'el precio está contando al entrar: ' + early[2]);

  const fin = () => JSON.stringify(amounts()) === JSON.stringify(['$385', '$1,180', '$2,950'])
    && $$('#pkgGrid .pkg li').every(li => getComputedStyle(li).opacity === '1');
  for (let i = 0; i < 50 && !fin(); i++) await w(100);
  ck($('#pkgGrid').classList.contains('pk-in'), 'entrada de tarjetas ejecutada');
  ck($$('#pkgGrid .pkg').every(c => getComputedStyle(c).opacity === '1'), 'tarjetas visibles al terminar');
  ck(JSON.stringify(amounts()) === JSON.stringify(['$385', '$1,180', '$2,950']), 'precios finales correctos: ' + amounts());
  ck($$('#pkgGrid .pkg li').every(li => getComputedStyle(li).opacity === '1'), 'listas de servicios visibles');
  ck($$('#pkgGrid .pkg-amount').every(a => getComputedStyle(a).color === getComputedStyle(a.closest('.pkg')).color), 'precio con el color de texto de su tarjeta (legible)');

  // Al pasar el cursor: solo crece un poco (sin inclinación ni brillo que siga al mouse)
  const card = $('#pkgGrid .pkg.tier-1');
  ck(!card.querySelector('.pkg-glare'), 'sin capa de brillo que siga al cursor');
  const r = card.getBoundingClientRect();
  card.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: r.left + 10, clientY: r.top + 10, pointerType: 'mouse' }));
  await w(60);
  ck(!card.style.transform && !card.style.getPropertyValue('--mx'), 'mover el cursor no inclina la tarjeta');
  const reglas = [...document.styleSheets].flatMap(sh => { try { return [...sh.cssRules]; } catch (e) { return []; } });
  const hover = sel => (reglas.find(x => x.selectorText === sel) || {}).style || {};
  ck(hover('.pkg:hover').transform === 'scale(1.03)', 'al pasar el cursor la tarjeta crece un poco: ' + hover('.pkg:hover').transform);
  ck(hover('.pkg.tier-2:hover').transform === 'scale(1.06)', 'el paquete popular crece desde su tamaño destacado: ' + hover('.pkg.tier-2:hover').transform);
  ck(/transform/.test(getComputedStyle(card).transitionProperty) && parseFloat(getComputedStyle(card).transitionDuration) > 0, 'el cambio de tamaño es suave');
  // Nitidez: sin capa 3D ni will-change, que hacen que el texto se vea borroso al crecer
  ck(getComputedStyle(card).willChange === 'auto', 'la tarjeta no usa will-change: ' + getComputedStyle(card).willChange);
  ck(getComputedStyle(card).transformStyle === 'flat' && getComputedStyle($('#pkgGrid')).perspective === 'none', 'sin espacio 3D en las tarjetas');
  // Al pasar el cursor no cambia nada más: ni sombra, ni destello del botón, ni íconos que giran
  const h1 = hover('.pkg:hover');
  ck(!h1.boxShadow && !h1.filter, 'al pasar el cursor no aparece sombra ni desenfoque');
  ck(!reglas.some(x => /\.pkg:hover \.btn::after|\.pkg li:hover svg/.test(x.selectorText || '')), 'sin destello del botón ni íconos que giran al pasar el cursor');

  // Paquete popular
  const pop = $('#pkgGrid .pkg.tier-2');
  ck(getComputedStyle(pop, '::before').animationName === 'pk-spin', 'borde giratorio en el paquete popular');

  // Botón
  $('#pkgGrid [data-quote="celebracion"]').click(); await w(200);
  ck(location.hash === '#/contacto?paquete=celebracion', 'Cotizar este paquete sigue funcionando');

  location.hash = '#/home';
  return { ok: fallos.length === 0, fallos };
})()
