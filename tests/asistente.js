// Asistente guiado del botón flotante
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const hasta = async (fn, ms = 3000) => { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await w(40); } return !!fn(); };
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const guardado = localStorage.getItem('idioma');
  if (typeof ASIS === 'undefined') return { ok: false, fallos: ['existe ASIS'] };
  const R = (t, l = 'es') => ASIS.responder(t, l);
  try {
    I18N.set('es');

    /* Buscador */
    let r = R('¿Cuánto cuesta?');
    ck(r.id === 'precios' && ['$385', '$1,180', '$2,950'].every(p => r.texto.includes(p)), 'precios con los tres montos: ' + r.id);
    ck(R('como aparto mi fecha').id === 'reservar', 'sin tildes ni signos encuentra «reservar»');
    ck(R('PARQUEO?').id === 'parqueo', 'mayúsculas encuentran «parqueo»');
    ck(R('¿Puedo traer mi propia comida?').id === 'proveedores', 'comida propia → proveedores');
    ck(R('¿Qué fechas tienen libres?').id === 'disponibilidad' && R('¿Qué fechas tienen libres?').accion.href === '#/contacto', 'fechas libres → calendario en Contacto');
    ck(R('¿Dónde quedan?').id === 'ubicacion' && /3ª Avenida Sur #14/.test(R('¿Dónde quedan?').texto), 'ubicación con la dirección');
    ck(/\$60/.test(R('¿Cuánto cuesta la hora extra?').texto), 'hora extra $60: ' + R('¿Cuánto cuesta la hora extra?').id);
    ck(R('¿si cancelo me devuelven el anticipo?').id === 'cancelacion', 'cancelación');
    for (const q of ['¿Hasta qué hora puede durar la fiesta?', 'a que hora termina el evento', '¿A qué hora hay que cerrar?', 'hora de cierre', '¿Podemos seguir hasta las 2 de la mañana?']) {
      const c = R(q); ck(c.id === 'horas' && /1:00 a\.m\./.test(c.texto), 'hora de cierre 1:00 a.m. («' + q + '»): ' + c.id);
    }
    ck(/1:00 a\.m\./.test(R('¿Cuánto cuesta la hora extra?').texto), 'la respuesta de horas menciona el cierre');
    for (const [q, l] of [['what time can I visit the venue', 'en'], ['¿hasta qué hora atienden por teléfono?', 'es'], ['¿cuándo cierran las reservas para diciembre?', 'es'], ['¿A qué hora puedo visitar el salón?', 'es']]) {
      ck(R(q, l).id !== 'horas', 'no es la hora de cierre: ' + q + ' → ' + R(q, l).id);
    }
    r = R('Somos como 45 personas');
    ck(r.id === 'invitados' && /Paquete Esencial/.test(r.texto) && r.texto.includes('$385') && !/Pendiente/.test(r.texto), '45 invitados → Esencial $385: ' + r.texto);
    r = R('cuanto cuesta para 80 personas');
    ck(r.id === 'invitados' && /Paquete Esencial/.test(r.texto) && /Pendiente de cotización/.test(r.texto), '80 → Esencial pendiente: ' + r.texto);
    r = R('130 invitados');
    ck(r.id === 'invitados' && /Paquete Celebración/.test(r.texto) && /Pendiente de cotización/.test(r.texto), '130 → Celebración pendiente: ' + r.texto);
    r = R('para 250 invitados');
    ck(r.id === 'invitados' && /200/.test(r.texto), '250 → máximo 200: ' + r.texto);
    ck(R('¿abren el 24 de diciembre?').id !== 'invitados', 'una fecha no se toma como invitados');
    r = R('tienen piscina');
    ck(r.id === 'nada' && r.accion && r.accion.href.startsWith('https://wa.me/50378459210?text=') && r.accion.href.includes(encodeURIComponent('tienen piscina')), 'sin respuesta → WhatsApp con la pregunta');
    r = R('how much does it cost', 'en');
    ck(r.id === 'precios' && /Essential Package/.test(r.texto) && !/Paquete/.test(r.texto), 'en inglés responde en inglés: ' + r.texto);
    ck(R('¿cuánto cuesta?', 'en').id === 'precios' && /Essential Package/.test(R('¿cuánto cuesta?', 'en').texto), 'pregunta en español con el sitio en inglés');
    ck(/Quote pending/.test(R('80 guests', 'en').texto), '80 guests → Quote pending');
    for (const q of ['what time does the party have to end', 'how late can we stay']) { const c = R(q, 'en'); ck(c.id === 'horas' && /1:00 a\.m\./.test(c.texto), 'closing time in English («' + q + '»): ' + c.id); }
    /* Casos de la revisión */
    ['puedo traer cohetes', 'se puede llevar pirotecnia', 'can i bring fireworks'].forEach(q =>
      ck(R(q, /bring/.test(q) ? 'en' : 'es').id === 'reglas', 'prohibido, no «sí»: ' + q + ' → ' + R(q).id));
    ['se puede llevar licor', 'puedo llevar mi mascota'].forEach(q => ck(!/^S[ií]\./.test(R(q).texto) && R(q).id !== 'proveedores', 'sin datos no dice «sí»: ' + q + ' → ' + R(q).id));
    ['para 15 años', 'cuanto cuesta para 15 anos', 'para 2027', 'para 1500 dolares que incluye', 'para 4 hrs', 'para 30 dias', 'para 20 mesas', 'hay parqueo para 50 carros']
      .forEach(q => ck(R(q).id !== 'invitados', 'no son invitados: ' + q));
    ck(R('hay parqueo para 50 carros').id === 'parqueo', 'parqueo para 50 carros → parqueo');
    [['somos 120', 120], ['a party for 100', 100, 'en'], ['numero de invitados 100', 100], ['number of guests is 100', 100, 'en'], ['book for 2 adults', 2, 'en'], ['son 2 adultos y 50 niños', 52]]
      .forEach(([q, n, l]) => { const x = R(q, l || 'es'); ck(x.id === 'invitados' && x.texto.includes(String(n)), `invitados ${n}: ${q} → ${x.id} ${x.texto}`); });
    ck(R('hola buenas tardes, cuanto cuesta').id === 'precios', 'el saludo no le gana a la pregunta: ' + R('hola buenas tardes, cuanto cuesta').id);
    ck(R('buenas noches quisiera saber el precio').id === 'precios', 'buenas noches + precio → precios');
    ck(R('buenas tardes').id === 'saludo', 'solo saludo → saludo');
    [['whats included in the celebration package', 'incluye', 'en'], ['how much is the security deposit', 'garantia', 'en'], ['is the deposit refundable', 'cancelacion', 'en'],
     ['cuanto cobran', 'precios'], ['cuanto es el deposito', 'reservar']]
      .forEach(([q, id, l]) => ck(R(q, l || 'es').id === id, `${q} → ${id}, no ${R(q, l || 'es').id}`));
    const antes = PACKAGES[0].price;
    PACKAGES[0].price = 999;
    ck(R('precios').texto.includes('$999'), 'los precios salen de PACKAGES');
    PACKAGES[0].price = antes;

    /* Panel */
    location.hash = '#/home'; await w(150);
    const fab = $('.fab-wa');
    ck(fab && fab.getAttribute('href').startsWith('https://wa.me/50378459210'), 'sin JavaScript el botón sigue siendo WhatsApp');
    ASIS.cerrar();
    const hashAntes = location.hash;
    fab.click(); await w(60);
    const panel = $('#asis');
    ck(panel && !panel.hidden && fab.getAttribute('aria-expanded') === 'true', 'el botón abre el panel');
    ck(location.hash === hashAntes, 'abrir el panel no cambia de página');
    ck(panel && panel.getAttribute('role') === 'dialog' && panel.hasAttribute('data-i18n-skip'), 'panel es diálogo y la traducción automática no lo toca');
    ck(document.activeElement === $('#asisInput'), 'el foco va al campo de texto');
    const chips = panel.querySelectorAll('.asis-chips button');
    ck(chips.length === 6, 'seis preguntas sugeridas: ' + chips.length);
    const log = $('#asisLog');
    ck(log.getAttribute('aria-live') === 'polite', 'las respuestas se anuncian a lectores de pantalla');
    const n0 = log.children.length;
    chips[0].click(); await w(60);
    ck(log.children.length === n0 + 2, 'una sugerencia agrega pregunta y respuesta');
    $('#asisInput').value = '<img src=x onerror="window.__xss=1">'; $('#asisForm').requestSubmit(); await w(60);
    ck(!log.querySelector('img') && !window.__xss && log.textContent.includes('<img'), 'el texto del visitante se muestra como texto');
    $('#asisInput').value = '¿dónde quedan?'; $('#asisForm').requestSubmit(); await w(60);
    ck(/Chalatenango/.test(log.lastElementChild.textContent), 'responde lo que se escribe');
    const wa = $('#asisWa');
    ck(wa && wa.href.startsWith('https://wa.me/50378459210') && wa.target === '_blank' && /noopener/.test(wa.rel), 'seguir por WhatsApp en pestaña nueva');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await w(60);
    ck(panel.hidden && fab.getAttribute('aria-expanded') === 'false' && document.activeElement === fab, 'Esc cierra y devuelve el foco al botón');
    ASIS.abrir(); I18N.set('en'); await hasta(() => /Hi|Hello/.test(log.textContent));
    ck(/How much/.test(panel.querySelector('.asis-chips').textContent) && !/Cuánto/.test(panel.textContent), 'en inglés el saludo y las sugerencias cambian: ' + panel.querySelector('.asis-chips').textContent);
    ck(/assistant/i.test(fab.getAttribute('aria-label')), 'etiqueta del botón en inglés: ' + fab.getAttribute('aria-label'));
    ASIS.cerrar();
  } finally {
    I18N.set('es');
    if (guardado === null) localStorage.removeItem('idioma'); else localStorage.setItem('idioma', guardado);
  }
  return { ok: fallos.length === 0, fallos };
})()
