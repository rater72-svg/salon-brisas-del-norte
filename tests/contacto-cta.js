// Botones de Reservar fecha en la vista Contacto
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const visible = el => !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
  const header = $('.header-cta .btn'), banda = $('.footer-cta');
  const ancho = innerWidth > 900;
  try {
    for (const r of ['home', 'quienes-somos', 'paquetes', 'galeria', 'politicas', 'privacidad']) {
      location.hash = '#/' + r; await w(150);
      if (ancho) ck(visible(header), `${r}: el botón del encabezado debe verse`);
      ck(visible(banda), `${r}: la franja "¿Listo para celebrar?" debe verse`);
    }
    location.hash = '#/contacto'; await w(150);
    ck(!visible(header), 'contacto: el botón del encabezado no debe verse');
    ck(!visible(banda), 'contacto: la franja "¿Listo para celebrar?" no debe verse');
    ck(visible($('#hamburger')) || ancho, 'contacto: el menú móvil sigue disponible');
    ck(visible($('.footer-grid')), 'contacto: el resto del pie sigue visible');
    location.hash = '#/contacto?paquete=celebracion'; await w(150);
    ck(!visible(header) && !visible(banda), 'contacto con parámetros: también se ocultan');
    location.hash = '#/home'; await w(150);
    if (ancho) ck(visible(header), 'al salir de contacto vuelve el botón del encabezado');
    ck(visible(banda), 'al salir de contacto vuelve la franja');
  } finally { location.hash = '#/home'; }
  return { ok: fallos.length === 0, fallos };
})()
