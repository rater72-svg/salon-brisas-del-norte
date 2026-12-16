// Envío del formulario de Contacto
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  location.hash = '#/contacto'; await w(400);
  const f = $('#contactForm'), btn = f.querySelector('[type=submit]'), err = $('#sendError');
  ck(typeof CONTACT === 'object' && 'endpoint' in CONTACT, 'falta la configuración CONTACT.endpoint');
  ck(err && err.hidden, 'falta el aviso de error #sendError (oculto al inicio)');
  ck(f.querySelector('input[name="website"]'), 'falta el campo trampa para robots');
  const hp = f.querySelector('input[name="website"]');
  ck(hp && hp.closest('[aria-hidden="true"]') && hp.tabIndex === -1 && getComputedStyle(hp.closest('[aria-hidden="true"]')).position === 'absolute', 'el campo trampa debe estar fuera de vista y del teclado');
  const original = { endpoint: CONTACT.endpoint, fetch: window.fetch };
  let llamadas = [];
  const mock = res => { llamadas = []; window.fetch = (url, opt) => { llamadas.push({ url, opt }); return res(); }; };
  const set = (id, v) => { $('#' + id).value = v; };
  const llenar = () => {
    $('#newRequest').click();
    location.hash = '#/contacto';
    const d = new Date(); d.setDate(d.getDate() + 3);
    set('fName', 'María Hernández'); set('fEmail', 'maria@ejemplo.com'); set('fPhone', '+503 7000-1234');
    set('fDate', d.toISOString().slice(0, 10)); set('fPkg', 'celebracion'); set('fGuests', '100');
    set('fType', 'Boda'); set('fMsg', 'Quiero celebrar una boda en el jardín.'); $('#fTerms').checked = true;
    if (hp) hp.value = '';
  };
  try {
    // Envío correcto
    CONTACT.endpoint = 'https://script.google.com/macros/s/PRUEBA/exec';
    let soltar; mock(() => new Promise(r => { soltar = () => r(new Response('{"ok":true}', { headers: { 'Content-Type': 'application/json' } })); }));
    llenar(); f.requestSubmit(); await w(60);
    ck(llamadas.length === 1, 'debe hacer un envío (hizo ' + llamadas.length + ')');
    ck(btn.disabled && /Enviando/.test(btn.textContent), 'el botón debe mostrar "Enviando…" y bloquearse');
    ck(!$('#success').classList.contains('show'), 'no debe confirmar antes de la respuesta');
    const c = llamadas[0] || { opt: {} }, body = new URLSearchParams(c.opt.body || '');
    ck(c.url === CONTACT.endpoint && c.opt.method === 'POST', 'debe enviar por POST al script');
    ck(!c.opt.headers, 'sin cabeceras propias (evita el bloqueo CORS de Google)');
    ck(c.opt.body instanceof URLSearchParams, 'el cuerpo debe ir como formulario (URLSearchParams), o Apps Script no lee los campos');
    for (const [k, v] of [['nombre', 'María Hernández'], ['correo', 'maria@ejemplo.com'], ['telefono', '+503 7000-1234'], ['evento', 'Boda'], ['invitados', '100']])
      ck(body.get(k) === v, `campo ${k}: "${body.get(k)}"`);
    ck(/Celebración/.test(body.get('paquete') || ''), 'el paquete debe ir con su nombre');
    ck(/\d{4}/.test(body.get('fecha') || '') && /^BN-\d{6}$/.test(body.get('folio') || ''), 'fecha legible y folio');
    ck(/jardín/.test(body.get('mensaje') || ''), 'el mensaje debe ir completo');
    ck(body.get('website') === '', 'el campo trampa debe ir vacío');
    soltar && soltar(); await w(80);
    ck($('#success').classList.contains('show'), 'tras la respuesta correcta se confirma');
    ck($('#folio').textContent === body.get('folio'), 'el folio mostrado coincide con el enviado');
    ck(err.hidden, 'sin aviso de error en un envío correcto');

    // Error del script
    mock(() => Promise.resolve(new Response('{"ok":false,"error":"x"}')));
    llenar(); f.requestSubmit(); await w(120);
    ck(!$('#success').classList.contains('show') && f.style.display !== 'none', 'con error no se confirma y el formulario sigue');
    ck(!err.hidden && /WhatsApp/.test(err.textContent), 'con error se muestra el aviso con WhatsApp');
    ck(!btn.disabled && /Enviar solicitud/.test(btn.textContent), 'el botón vuelve a su estado');
    ck($('#fName').value === 'María Hernández' && $('#fMsg').value.length > 10, 'los datos escritos se conservan');
    ck(/wa\.me\/50378459210\?text=/.test($('#waFallback').href) && /Mar%C3%ADa/.test($('#waFallback').href), 'el WhatsApp de respaldo lleva la solicitud');

    // Sin conexión
    mock(() => Promise.reject(new TypeError('Failed to fetch')));
    f.requestSubmit(); await w(120);
    ck(!err.hidden && !$('#success').classList.contains('show'), 'sin conexión se muestra el aviso');
    // Corregir y reenviar oculta el aviso
    mock(() => Promise.resolve(new Response('{"ok":true}')));
    f.requestSubmit(); await w(120);
    ck(err.hidden && $('#success').classList.contains('show'), 'al reenviar con éxito se oculta el aviso');

    // Folio ajustado por el script
    mock(() => Promise.resolve(new Response('{"ok":true,"folio":"BN-999999-2"}')));
    llenar(); f.requestSubmit(); await w(120);
    ck($('#folio').textContent === 'BN-999999-2', 'se muestra el folio que devuelve el script');
    ck(/BN-999999-2/.test(decodeURIComponent($('#waConfirm').href)), 'el WhatsApp de confirmación usa ese folio');

    // Robot: campo trampa lleno, no se envía nada
    mock(() => Promise.resolve(new Response('{"ok":true}')));
    llenar(); if (hp) hp.value = 'spam.com'; f.requestSubmit(); await w(120);
    ck(llamadas.length === 0, 'con el campo trampa lleno no se envía');

    // Sin script configurado
    CONTACT.endpoint = '';
    mock(() => Promise.resolve(new Response('{"ok":true}')));
    llenar(); f.requestSubmit(); await w(120);
    ck(llamadas.length === 0 && !err.hidden && !$('#success').classList.contains('show'), 'sin script configurado se avisa y no se confirma');
  } finally {
    CONTACT.endpoint = original.endpoint; window.fetch = original.fetch;
    $('#newRequest').click(); location.hash = '#/home';
  }
  return { ok: fallos.length === 0, fallos };
})()
