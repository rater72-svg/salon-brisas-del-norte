// Pruebas de los efectos de las tarjetas de Nuestros Paquetes. Devuelve {ok, fallos}.
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  document.documentElement.style.scrollBehavior = 'auto';

  location.hash = '#/home'; await w(200);
  location.hash = '#/paquetes'; await w(350);
  const amounts = () => $$('#pkgGrid .pkg-amount').map(a => a.textContent.trim());
  const early = amounts();
  ck(early.length === 3, 'tres precios animables (.pkg-amount)');
  ck(early[2] !== '$1,150', 'el precio está contando al entrar: ' + early[2]);

  // Espera a que termine la animación (máx. 5 s) en lugar de un tiempo fijo
  const fin = () => JSON.stringify(amounts()) === JSON.stringify(['$350', '$650', '$1,150'])
    && $$('#pkgGrid .pkg li').every(li => getComputedStyle(li).opacity === '1');
  for (let i = 0; i < 50 && !fin(); i++) await w(100);
  ck($('#pkgGrid').classList.contains('pk-in'), 'entrada de tarjetas ejecutada');
  ck($$('#pkgGrid .pkg').every(c => getComputedStyle(c).opacity === '1'), 'tarjetas visibles al terminar');
  ck(JSON.stringify(amounts()) === JSON.stringify(['$350', '$650', '$1,150']), 'precios finales correctos: ' + amounts());
  ck($$('#pkgGrid .pkg li').every(li => getComputedStyle(li).opacity === '1'), 'listas de servicios visibles');
  ck($$('#pkgGrid .pkg-amount').every(a => getComputedStyle(a).color === getComputedStyle(a.closest('.pkg')).color), 'precio con el color de texto de su tarjeta (legible)');

  // Brillo que sigue al cursor + inclinación 3D
  const card = $('#pkgGrid .pkg.tier-1');
  ck(!!card.querySelector('.pkg-glare'), 'capa de brillo en cada tarjeta');
  const r = card.getBoundingClientRect();
  card.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: r.left + 10, clientY: r.top + 10, pointerType: 'mouse' }));
  await w(60);
  ck(/rotateX/.test(card.style.transform), 'inclinación 3D al mover el cursor');
  ck(card.style.getPropertyValue('--mx') !== '', 'brillo sigue al cursor (--mx)');
  card.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true, pointerType: 'mouse' }));
  await w(60);
  ck(!/rotateX/.test(card.style.transform), 'vuelve a su lugar al salir el cursor');

  // Borde animado del paquete más popular
  const pop = $('#pkgGrid .pkg.tier-2');
  ck(getComputedStyle(pop, '::before').animationName === 'pk-spin', 'borde giratorio en el paquete popular');

  // El botón sigue funcionando
  $('#pkgGrid [data-quote="celebracion"]').click(); await w(200);
  ck(location.hash === '#/contacto?paquete=celebracion', 'Cotizar este paquete sigue funcionando');

  location.hash = '#/home';
  return { ok: fallos.length === 0, fallos };
})()
