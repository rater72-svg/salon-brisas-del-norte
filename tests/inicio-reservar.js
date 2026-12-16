// Inicio: tarjeta «Cómo reservar» en lugar de la cotización rápida
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const guardado = localStorage.getItem('idioma');
  try {
    I18N.set('es');
    location.hash = '#/home'; await w(150);
    const card = $('#comoReservar');
    ck(card, 'existe la tarjeta «Cómo reservar»');
    if (!card) return { ok: false, fallos };
    ck(!$('#quickQuote') && !$('#qqGuests') && !$('#qqPkg'), 'ya no está la cotización rápida');
    ck(!card.querySelector('input, select, form'), 'la tarjeta no tiene campos');
    ck(!/\$\s?\d/.test(card.textContent), 'la tarjeta no muestra precios');
    ck(card.querySelectorAll('ol li').length === 3, 'tiene tres pasos');
    ck(/24 horas hábiles/.test(card.textContent) && /30 %/.test(card.textContent), 'menciona respuesta en 24 horas hábiles y anticipo del 30 %');
    const btn = card.querySelector('a.btn');
    ck(btn && btn.getAttribute('href') === '#/contacto' && btn.textContent.trim() === 'Solicitar cotización', 'el botón lleva a Contacto');
    const wa = card.querySelector('a[href^="https://wa.me/50378459210"]');
    ck(wa && wa.target === '_blank' && /noopener/.test(wa.rel), 'enlace a WhatsApp para agendar visita');
    ck(typeof initQuickQuote === 'function' && initQuickQuote.toString().replace(/\s/g, '') === 'functioninitQuickQuote(){}', 'queda solo un initQuickQuote vacío por si el navegador tiene el 12-main.js viejo en caché');
    const locales = [...document.querySelectorAll('script[src^="js/"], link[rel="stylesheet"][href^="css/"]')];
    ck(locales.length > 30 && locales.every(e => /\?v=\d{8,}$/.test(e.getAttribute('src') || e.getAttribute('href'))), 'todos los archivos propios llevan versión para evitar mezclas en caché');
    I18N.set('en'); await w(30);
    ck(/How to book/i.test(card.textContent) && /Request a quote/.test(btn.textContent) && !/Cuéntanos|Aparta/.test(card.textContent), 'la tarjeta se traduce: ' + card.textContent.replace(/\s+/g, ' ').trim());
  } finally {
    I18N.set('es');
    if (guardado === null) localStorage.removeItem('idioma'); else localStorage.setItem('idioma', guardado);
  }
  return { ok: fallos.length === 0, fallos };
})()
