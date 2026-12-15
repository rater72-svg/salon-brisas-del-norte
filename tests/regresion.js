// Regresión
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (cond, msg) => { if (!cond) fallos.push(msg); };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const go = async h => { location.hash = h; await w(150); };

  // 1. Rutas
  for (const r of ['home','quienes-somos','paquetes','galeria','contacto','politicas','privacidad']) {
    await go('#/' + r);
    ck($('.view.active')?.dataset.view === r, 'ruta ' + r);
  }

  // 2. Cotizar paquete
  await go('#/paquetes');
  $('#pkgGrid [data-quote="todo"]').click(); await w(200);
  ck(location.hash === '#/contacto?paquete=todo', 'hash preselección: ' + location.hash);
  ck($('#fPkg').value === 'todo', 'select preseleccionado');

  // 3. Formulario
  const f = $('#contactForm'), set = (id, v) => { $('#' + id).value = v; };
  set('fPkg', ''); f.requestSubmit(); await w(50);
  ck($$('.field.invalid').length >= 8, 'campos inválidos vacíos: ' + $$('.field.invalid').length);
  set('fName', 'María Hernández'); set('fEmail', 'maria@ejemplo.com'); set('fPhone', '+503 7000-1234');
  const d = new Date(); d.setDate(d.getDate() + 1); set('fDate', d.toISOString().slice(0, 10));
  set('fPkg', 'esencial'); set('fGuests', '250'); set('fMsg', 'Quiero celebrar una boda pequeña.');
  $('#fTerms').checked = true;
  f.requestSubmit(); await w(50);
  ck($('#eGuests').textContent === 'Indica entre 1 y 200 invitados.' && $('#fGuests').closest('.field').classList.contains('invalid'), 'error de capacidad máxima');
  const ep = CONTACT.endpoint, ft = window.fetch;
  CONTACT.endpoint = 'https://script.google.com/macros/s/PRUEBA/exec';
  window.fetch = () => Promise.resolve(new Response('{"ok":true}'));
  set('fGuests', '100'); f.requestSubmit(); await w(150);
  ck($('#fPkg').value === 'celebracion', 'al enviar se aplica la regla del paquete (100 en Esencial → Celebración)');
  CONTACT.endpoint = ep; window.fetch = ft;
  ck($('#success').classList.contains('show'), 'confirmación visible');

  // 4. Galería
  await go('#/galeria');
  $('[data-cat="noche"]').click(); await w(50);
  ck($$('.g-item').length === 6, 'filtro noche = 6');
  $('.g-item').click(); await w(50);
  ck($('#lbCount').textContent === '1 / 6', 'lightbox abre 1/6');
  $('#lbNext').click();
  ck($('#lbCount').textContent === '2 / 6', 'lightbox siguiente 2/6');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  ck(!$('#lightbox').classList.contains('open'), 'lightbox cierra con Esc');

  // 5. Cotizador
  await go('#/home');
  set('qqGuests', '150'); $('#qqGuests').dispatchEvent(new Event('input'));
  ck($('#qqPkg').value === 'celebracion' && /Pendiente de cotización/.test($('#qqLines').textContent), 'cotizador: 150 en Celebración queda pendiente');
  set('qqGuests', '170'); $('#qqGuests').dispatchEvent(new Event('input'));
  ck($('#qqPkg').value === 'todo', 'cotizador: 170 pasa a Todo Incluido');

  // 6. Enlaces
  const dead = $$('a').filter(a => !a.getAttribute('href') || a.getAttribute('href') === '#');
  ck(dead.length === 0, 'enlaces muertos: ' + dead.length);

  // 7. Placeholders
  const broken = $$('img[data-failed]').filter(i => i.complete && i.naturalWidth === 0);
  ck(broken.length === 0, 'placeholders rotos: ' + broken.length);

  setTimeout(() => location.reload(), 50);
  return { ok: fallos.length === 0, fallos };
})()
