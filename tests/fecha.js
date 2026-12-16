// Campo de fecha: un clic en cualquier parte abre el selector; siguen el teclado y el calendario de disponibilidad
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const f = document.getElementById('fDate');
  location.hash = '#/contacto'; await w(500);

  ck(f.type === 'date' && !f.readOnly && !f.disabled, 'el campo sigue siendo de fecha y se puede escribir');
  ck(getComputedStyle(f).cursor === 'pointer', 'el campo muestra la mano al pasar el cursor');

  // Un clic en el campo pide abrir el selector
  let abierto = 0;
  f.showPicker = () => { abierto++; };
  f.click();
  ck(abierto === 1, 'un clic en el campo abre el selector de fechas');

  // Si el navegador se niega a abrirlo, no aparece ningún error
  let error = null;
  const alError = e => { error = e.message; };
  addEventListener('error', alError);
  f.showPicker = () => { throw new DOMException('no permitido', 'NotAllowedError'); };
  f.click(); await w(50);
  removeEventListener('error', alError);
  ck(!error, 'si el selector no se puede abrir, no hay error: ' + error);
  delete f.showPicker;

  // El calendario de disponibilidad sigue llenando la fecha
  const libre = document.querySelector('#calGrid button[data-date]:not([disabled])');
  if (libre) {
    libre.click(); await w(100);
    ck(f.value === libre.dataset.date, 'el calendario de disponibilidad sigue poniendo la fecha');
    f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return { ok: fallos.length === 0, fallos };
})();
