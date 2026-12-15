// Idioma: motor, botón y envío
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const html = s => $(s).innerHTML.replace(/ style="[^"]*"| stroke-dash\w+="[^"]*"/g, '')
    .replace(/ class="([^"]*)"/g, (m, c) => ' class="' + c.split(' ').filter(x => x !== 'in' && x !== 'done').join(' ') + '"');
  ck(typeof I18N === 'object' && typeof I18N.set === 'function', 'falta el módulo I18N');
  if (fallos.length) return { ok: false, fallos };
  const guardado = localStorage.getItem('idioma'), original = window.fetch, ep = CONTACT.endpoint;
  try {
    I18N.set('es'); location.hash = '#/home'; await w(300);

    // Idioma inicial
    ck(I18N.initialLang(null, 'en-US') === 'en', 'navegador en inglés sin elección → en');
    ck(I18N.initialLang(null, 'es-SV') === 'es', 'navegador en español → es');
    ck(I18N.initialLang('es', 'en-US') === 'es', 'la elección guardada manda');

    // Botón
    const btn = $('#langToggle');
    ck(btn && btn.closest('.header-cta'), 'falta el botón ES | EN en el encabezado');
    ck(btn && getComputedStyle(btn).display !== 'none', 'el botón debe verse');
    ck(btn && /Cambiar idioma \/ Change language/.test(btn.getAttribute('aria-label') || ''), 'etiqueta accesible bilingüe fija');

    // Ida y vuelta
    await CAL.ready; await w(50);
    const mainES = html('main'), pieES = html('.site-footer'), tituloES = document.title;
    btn.click(); await w(100);
    ck(I18N.lang() === 'en' && document.documentElement.lang === 'en', 'el botón cambia a inglés y <html lang="en">');
    ck(localStorage.getItem('idioma') === 'en', 'se recuerda la elección');
    ck($('.main-nav a[data-route="home"]').textContent.trim() === 'Home', 'el menú se traduce (Inicio → Home)');
    ck(/^Home · /.test(document.title), 'el título de la pestaña se traduce: ' + document.title);
    ck(btn.querySelector('[data-l="en"]').classList.contains('on') && btn.getAttribute('aria-label') === 'Cambiar idioma / Change language', 'el botón marca EN y su etiqueta no se traduce');
    btn.click(); await w(100);
    ck(I18N.lang() === 'es' && document.documentElement.lang === 'es', 'vuelve a español');
    ck(html('main') === mainES, 'al volver a ES el contenido de <main> es idéntico');
    ck(html('.site-footer') === pieES, 'al volver a ES el pie es idéntico');
    ck(document.title === tituloES, 'al volver a ES el título es el original');
    I18N.set('en');
    location.hash = '#/contacto'; await w(200);
    ck(/^Contact · /.test(document.title), 'al navegar con EN el título sigue en inglés: ' + document.title);
    location.hash = '#/home'; await w(200);
    I18N.set('es');
    ck(document.title === tituloES, 'al volver a ES tras navegar, el título es el original');

    // Texto que el código cambia con EN activo
    I18N.set('en');
    const d = document.createElement('p'); d.textContent = 'Inicio'; $('main').appendChild(d); await w(30);
    ck(d.textContent === 'Home', 'lo que se agrega con EN se traduce');
    d.textContent = 'Contacto'; await w(30);
    ck(d.textContent === 'Contact', 'lo que el código reescribe con EN se traduce');
    I18N.set('es');
    ck(d.textContent === 'Contacto', 'al volver a ES queda el último texto en español');
    d.remove();

    // Opciones y campos
    location.hash = '#/contacto'; await w(200);
    $('#newRequest').click(); location.hash = '#/contacto'; await w(100);
    $('#fName').value = 'Boda';
    I18N.set('en');
    const op = [...$('#fType').options];
    ck(op.map(o => o.value).join('|') === 'Boda|Quince años|Evento corporativo|Graduación|Reunión familiar|Otro', 'los valores de Tipo de evento siguen en español');
    ck(op[0].textContent === 'Wedding', 'el texto visible de la opción está en inglés');
    ck([...$('#qqType').options].every(o => o.value && o.value === o.value.normalize()) && $('#qqType').options[0].value === 'Boda', 'la cotización rápida también tiene valores en español');
    ck($('#fName').value === 'Boda', 'lo escrito en los campos no cambia');
    I18N.set('es');

    // Envío idéntico
    CONTACT.endpoint = 'https://script.google.com/macros/s/PRUEBA/exec';
    const enviar = async lang => {
      I18N.set(lang);
      $('#newRequest').click(); location.hash = '#/contacto'; await w(80);
      const set = (id, v) => { $('#' + id).value = v; };
      const f = new Date(); f.setDate(f.getDate() + 40);
      set('fName', 'María Hernández'); set('fEmail', 'maria@ejemplo.com'); set('fPhone', '+503 7000-1234');
      set('fDate', f.toISOString().slice(0, 10)); set('fPkg', 'celebracion'); set('fGuests', '100');
      set('fType', 'Quince años'); set('fMsg', 'Queremos una fiesta en el jardín.'); $('#fTerms').checked = true;
      let cuerpo = null;
      window.fetch = (url, opt) => { if (opt && opt.method === 'POST') { cuerpo = new URLSearchParams(opt.body); return Promise.resolve(new Response('{"ok":true}')); } return original(url, opt); };
      $('#contactForm').requestSubmit(); await w(150);
      window.fetch = original;
      const sinFolio = s => String(s || '').replace(/BN-\d+/g, 'BN-X');
      const datos = cuerpo ? [...cuerpo].filter(([k]) => k !== 'folio').map(([k, v]) => k + '=' + v).join('&') : null;
      return { datos, wa: sinFolio(decodeURIComponent($('#waConfirm').href)) };
    };
    const es = await enviar('es'), en = await enviar('en');
    ck(es.datos && es.datos === en.datos, 'lo enviado es idéntico en ES y EN');
    ck(en.datos && /evento=Quince años/.test(en.datos) && /paquete=Paquete Celebración/.test(en.datos), 'tipo de evento y paquete se envían en español');
    ck(es.wa === en.wa, 'el WhatsApp de confirmación es idéntico en ES y EN');
  } finally {
    window.fetch = original; CONTACT.endpoint = ep;
    I18N.set('es');
    if (guardado === null) localStorage.removeItem('idioma'); else localStorage.setItem('idioma', guardado);
    $('#newRequest') && $('#newRequest').click(); location.hash = '#/home';
  }
  return { ok: fallos.length === 0, fallos };
})()
