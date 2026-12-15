// Calendario de disponibilidad
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const mas = (iso, n) => { const [a, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10); };
  ck(typeof CAL === 'object' && typeof CAL.load === 'function' && typeof CAL.isBooked === 'function', 'falta el módulo CAL');
  if (fallos.length) return { ok: false, fallos };
  const original = window.fetch, ep = CONTACT.endpoint;
  const hoy = CAL.today(), libre = mas(hoy, 6), ocupada = mas(hoy, 5), lejana = mas(hoy, 45);
  let pedidos = [];
  const responder = (cuerpo, falla) => { pedidos = []; let soltar; window.fetch = (url, opt) => { pedidos.push({ url: String(url), opt }); return new Promise((ok, mal) => { soltar = () => falla ? mal(new TypeError('Failed to fetch')) : ok(new Response(JSON.stringify(cuerpo))); }); }; return () => soltar && soltar(); };
  const dia = iso => $(`#calGrid [data-date="${iso}"]`);
  const irA = async iso => { CAL.show(iso); await w(30); };
  try {
    location.hash = '#/contacto'; await w(300);
    CONTACT.endpoint = 'https://script.google.com/macros/s/PRUEBA/exec';
    $('#newRequest').click(); location.hash = '#/contacto'; await w(100);

    // Carga
    let soltar = responder({ ok: true, fechas: [ocupada, lejana] });
    const carga = CAL.load(); await w(30);
    ck(/Cargando disponibilidad/.test($('#calStatus').textContent), 'mientras carga debe decir "Cargando disponibilidad…"');
    soltar(); await carga; await w(30);
    ck(pedidos.length === 1 && /[?&]accion=fechas$/.test(pedidos[0].url) && !(pedidos[0].opt && pedidos[0].opt.body), 'un solo GET a ?accion=fechas, sin datos del cliente');
    ck(CAL.isBooked(ocupada) && !CAL.isBooked(libre), 'isBooked distingue fechas');
    ck($('#calStatus').textContent.trim() === '', 'tras cargar no queda mensaje de estado');

    // Días
    await irA(ocupada);
    ck(dia(ocupada) && dia(ocupada).classList.contains('is-booked') && dia(ocupada).disabled, 'el día reservado está marcado y deshabilitado');
    ck(dia(ocupada) && /reservad/i.test(dia(ocupada).getAttribute('aria-label') || ''), 'el día reservado lo dice en su etiqueta');
    const ayer = mas(hoy, -1);
    if (ayer.slice(0, 7) === hoy.slice(0, 7)) { await irA(hoy); ck(dia(ayer) && dia(ayer).disabled && dia(ayer).classList.contains('is-past'), 'los días pasados están apagados'); }
    await irA(libre);
    ck(dia(libre) && !dia(libre).disabled, 'el día libre se puede elegir');
    dia(libre).focus(); dia(libre).click(); await w(30);
    ck(document.activeElement && document.activeElement.dataset.date === libre, 'tras elegir un día el foco sigue en ese día');
    ck($('#fDate').value === libre, 'elegir un día llena la fecha del formulario');
    ck(dia(libre) && dia(libre).classList.contains('is-selected'), 'el día elegido queda resaltado');
    await irA(lejana);
    ck(dia(lejana) && dia(lejana).classList.contains('is-booked'), 'muestra reservas de meses siguientes');
    const lum = c => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(n => { n = n / 255; return n <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    const borde = getComputedStyle(dia(lejana)).borderTopColor;
    ck(1.05 / (lum(borde) + .05) >= 3, 'el borde del día reservado contrasta al menos 3:1 con el fondo blanco (' + borde + ')');

    // Zona horaria: a las 19:00 del 9 de marzo en El Salvador, "mañana" es el 10
    const realNow = Date.now;
    Date.now = () => Date.parse('2027-03-10T01:00:00Z');
    const t1 = CAL.today(), t2 = tomorrowISO();
    Date.now = realNow;
    ck(t1 === '2027-03-09' && t2 === '2027-03-10', `hoy y mañana usan la hora de El Salvador (hoy ${t1}, mañana ${t2})`);

    // Límites de meses
    await irA(hoy);
    ck($('#calPrev').disabled, 'no se puede ir antes del mes actual');
    for (let i = 0; i < 18; i++) $('#calNext').click();
    ck($('#calNext').disabled, 'no se puede pasar de 18 meses');
    ck(!$('#calPrev').disabled, 'desde el último mes se puede regresar');

    // Escribir la fecha mueve el calendario
    $('#fDate').value = lejana; $('#fDate').dispatchEvent(new Event('change')); await w(30);
    ck(dia(lejana), 'cambiar la fecha del formulario muestra ese mes');
    $('#newRequest').click(); await w(50);
    ck(dia(mas(hoy, 1)) || dia(hoy), 'al limpiar el formulario el calendario vuelve al mes actual');
    ck(!$('#calGrid .is-selected'), 'al limpiar el formulario no queda día resaltado');

    // Avisos en Contacto
    $('#fDate').value = ocupada;
    ck(validateField('fDate') === false, 'una fecha reservada no pasa la validación');
    ck(/ya está reservada/.test($('#eDate') ? $('#eDate').textContent : ''), 'el error dice que la fecha ya está reservada');
    $('#fDate').value = libre;
    ck(validateField('fDate') === true && !/reservada/.test($('#eDate') ? $('#eDate').textContent : 'reservada'), 'una fecha libre pasa y el mensaje vuelve al normal');
    $('#newRequest').click();
    location.hash = '#/contacto?fecha=' + ocupada; await w(150);
    ck($('#fDate').closest('.field').classList.contains('invalid'), 'una fecha reservada que llega por la URL queda marcada');
    $('#newRequest').click(); await w(50);

    // Aviso en la cotización rápida
    location.hash = '#/home'; await w(200);
    $('#qqDate').value = ocupada; $('#qqDate').dispatchEvent(new Event('change')); await w(30);
    ck(getComputedStyle($('#qqWarn')).display !== 'none' && /ya está reservada/.test($('#qqWarn').textContent), 'la cotización rápida avisa que la fecha está reservada');
    $('#quickQuote').requestSubmit(); await w(100);
    ck(location.hash === '#/home', 'con fecha reservada la cotización rápida no avanza');
    $('#qqDate').value = libre; $('#qqDate').dispatchEvent(new Event('change')); await w(30);
    ck(!/reservada/.test($('#qqWarn').textContent) || getComputedStyle($('#qqWarn')).display === 'none', 'con fecha libre desaparece el aviso');
    $('#qqDate').value = '';

    // Lista que llega tarde
    location.hash = '#/contacto'; await w(150);
    const tarde = mas(hoy, 9);
    soltar = responder({ ok: true, fechas: [tarde] });
    const c1 = CAL.load();
    $('#fDate').value = tarde; $('#fDate').dispatchEvent(new Event('input')); await w(20);
    ck(!$('#fDate').closest('.field').classList.contains('invalid'), 'antes de cargar no se marca nada');
    soltar(); await c1; await w(50);
    ck($('#fDate').closest('.field').classList.contains('invalid'), 'cuando llega la lista se revalida la fecha escrita');
    $('#newRequest').click(); await w(50);
    soltar = responder({ ok: true, fechas: [ocupada, lejana] }); const c0 = CAL.load(); soltar(); await c0;

    // Error
    soltar = responder(null, true);
    const c2 = CAL.load(); soltar(); await c2; await w(30);
    ck(/No pudimos cargar la disponibilidad/.test($('#calStatus').textContent) && $('#calStatus a[href*="wa.me"]'), 'si falla, avisa con WhatsApp');
    ck(!CAL.isBooked(ocupada), 'si falla, no inventa reservas');
    soltar = responder({ ok: false });
    const c3 = CAL.load(); soltar(); await c3; await w(30);
    ck(/No pudimos cargar/.test($('#calStatus').textContent), 'respuesta ok:false también avisa');

    // Ubicación
    if (innerWidth > 1024) {
      const f = $('.form-card').getBoundingClientRect(), c = $('#calCard').getBoundingClientRect();
      ck(c.left > f.right - 5 && c.top < f.bottom, 'en escritorio la tarjeta va a la derecha del formulario');
    }
  } finally {
    window.fetch = original; CONTACT.endpoint = ep;
    $('#newRequest').click(); location.hash = '#/home';
    await CAL.load().catch(() => {});
  }
  return { ok: fallos.length === 0, fallos };
})()
