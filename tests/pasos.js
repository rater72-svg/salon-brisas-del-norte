// Contacto: formulario por pasos y mosaico (información a la izquierda, calendario a la derecha)
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const set = (id, v) => { const e = $('#' + id); e.value = v; ['input', 'change'].forEach(t => e.dispatchEvent(new Event(t, { bubbles: true }))); };
  const visibles = () => $$('#contactForm [data-paso]').filter(c => c.offsetParent).map(c => +c.dataset.paso);
  const enPaso = i => visibles().length > 0 && visibles().every(p => p === i) && $$('#pasos li')[i].getAttribute('aria-current') === 'step' && $$('#pasos [aria-current]').length === 1;
  const enter = id => $('#' + id).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  const original = window.fetch, ep = CONTACT.endpoint;
  let envios = 0;
  try {
    CONTACT.endpoint = 'https://script.google.com/macros/s/PRUEBA/exec';
    window.fetch = (u, o) => o && o.method === 'POST' ? (envios++, Promise.resolve(new Response('{"ok":true}'))) : original(u, o);
    location.hash = '#/contacto'; await w(300);
    $('#newRequest').click(); await w(80);

    // Paso 1
    ck(enPaso(0), 'empieza en el paso 1 y solo se ven sus campos');
    ck($('#pasoAtras').hidden && !$('#pasoSig').hidden && $('#formActions').hidden, 'en el paso 1 solo está Siguiente');
    $('#pasoSig').click();
    ck(enPaso(0) && $('#fDate').closest('.field').classList.contains('invalid'), 'sin fecha no avanza y marca el campo');
    ck(!$('#fName').closest('.field').classList.contains('invalid'), 'no marca errores de pasos que aún no se ven');
    const d = new Date(); d.setDate(d.getDate() + 50);
    set('fDate', d.toISOString().slice(0, 10)); set('fGuests', '75');
    enter('fGuests');
    ck(enPaso(1) && envios === 0, 'Enter avanza al paso 2 sin enviar');
    ck(document.activeElement.id === 'fPkg', 'al avanzar, el foco va al primer campo del paso: ' + document.activeElement.id);

    // Paso 2: tarjetas de paquete, lista accesible por teclado
    ck($('.pkg-option').offsetParent && $('#fPkg').tabIndex >= 0 && $('#fPkg').offsetWidth <= 2, 'el paquete se elige en tarjetas y la lista queda para el teclado');
    $('.pkg-option input[value="esencial"]').click(); set('fMsg', 'Queremos una fiesta en el jardín.');
    ck($('#fPkg').value === 'esencial', 'la tarjeta elige el paquete');
    $('#pasoAtras').click();
    ck(enPaso(0) && $('#fGuests').value === '75', 'Atrás regresa sin perder lo escrito');
    ck(/Pendiente de cotización/.test($('#guestHint').textContent), 'el aviso de capacidad se ve junto a los invitados');
    $('#pasoSig').click(); $('#pasoSig').click();

    // Paso 3
    ck(enPaso(2) && $('#pasoSig').hidden && !$('#formActions').hidden, 'en el paso 3 está Enviar solicitud');
    ck($$('#pasos li.hecho').length === 2, 'los pasos anteriores quedan marcados');

    // Tocar el calendario regresa al paso de la fecha
    const dia = $('#calGrid .cal-day:not([disabled])'); dia.click();
    ck(enPaso(0) && $('#fDate').value === dia.dataset.date, 'tocar un día regresa al paso 1 con esa fecha');

    // Error en otro paso al enviar
    set('fName', 'María Hernández'); set('fEmail', 'maria@ejemplo.com'); set('fPhone', '+503 7000-1234'); $('#fTerms').checked = true;
    irPaso(2); set('fMsg', ''); $('#contactForm').requestSubmit(); await w(60);
    ck(enPaso(1) && document.activeElement.id === 'fMsg' && envios === 0, 'si falta algo de otro paso, va a ese paso y lo enfoca');
    set('fMsg', 'Queremos una fiesta en el jardín.'); irPaso(2);
    $('#contactForm [type=submit]').click(); await w(150);
    ck(envios === 1 && $('#success').classList.contains('show'), 'con todo completo se envía una vez y se confirma');
    $('#newRequest').click(); await w(80);
    ck(enPaso(0), 'otra solicitud empieza en el paso 1');

    // Distribución
    const r = s => $(s).getBoundingClientRect();
    ck($('.ct-info').compareDocumentPosition($('#calCard')) & 4 && $('#calCard').compareDocumentPosition($('#contactForm')) & 4, 'orden de lectura: información, calendario, formulario');
    if (innerWidth > 1000) {
      ck(r('#calCard').left >= r('.ct-info').right && Math.abs(r('#calCard').top - r('.ct-info').top) < 2, 'calendario a la derecha de la información');
      ck(r('.form-card').width > r('.ct-mosaico').width * .85 && r('.form-card').top >= r('#calCard').bottom, 'formulario a todo el ancho, debajo');
    }
    const est = q => getComputedStyle($(q));
    ck(est('.ct-azul').backgroundColor !== est('.ct-azul').color && est('.ct-azul').backgroundColor !== est('.ct-horario').backgroundColor, 'la dirección se lee: fondo azul con texto claro');
    ck(est('.ct-oro').backgroundColor !== est('.ct-horario').backgroundColor, 'la tarjeta de WhatsApp va en dorado');
    $$('.ct-dato').forEach(t => { const a = t.querySelector('a:not(.btn)'); if (a) ck(a.getBoundingClientRect().right <= t.getBoundingClientRect().right - 8, 'el dato cabe en su tarjeta: ' + a.textContent); });
    irPaso(2);
    const medio = q => r(q).top + r(q).height / 2;
    if (innerWidth > 600) ck(Math.abs(medio('#pasoAtras') - medio('#contactForm [type=submit]')) < 3, 'Atrás y Enviar van en la misma fila');
    irPaso(0);
    ck(document.documentElement.scrollWidth <= innerWidth, 'nada se sale de la pantalla');
  } finally {
    window.fetch = original; CONTACT.endpoint = ep; $('#newRequest').click(); location.hash = '#/home';
  }
  return { ok: fallos.length === 0, fallos };
})();
