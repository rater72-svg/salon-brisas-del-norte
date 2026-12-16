// Idioma: motor, botón y envío
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const html = s => $(s).innerHTML.replace(/ style="[^"]*"| stroke-dash\w+="[^"]*"/g, '')
    .replace(/(<b[^>]*data-count="([^"]*)"[^>]*>)[^<]*/g, '$1$2')
    .replace(/ class="([^"]*)"/g, (m, c) => ' class="' + c.split(' ').filter(x => !['in', 'done', 'drawn', 'fx-wait', 'fx-go'].includes(x)).join(' ') + '"').replace(/ class=""/g, '');
  ck(typeof I18N === 'object' && typeof I18N.set === 'function', 'falta el módulo I18N');
  if (fallos.length) return { ok: false, fallos };
  const guardado = localStorage.getItem('idioma'), original = window.fetch, ep = CONTACT.endpoint;
  try {
    I18N.set('es'); location.hash = '#/home'; await w(300);

    // Idioma inicial
    ck(I18N.initialLang(null, 'en-US') === 'en', 'navegador en inglés sin elección → en');
    ck(I18N.initialLang(null, 'es-SV') === 'es', 'navegador en español → es');
    ck(I18N.initialLang('es', 'en-US') === 'es', 'la elección guardada manda');

    // Sin destello de español al abrir en inglés
    const guardia = await (await fetch('/js/intro-guard.js?' + Date.now())).text();
    ck(/i18n-pendiente/.test(guardia) && /localStorage\.getItem\('idioma'\)/.test(guardia), 'el arranque oculta la página mientras se traduce');
    ck(!document.documentElement.classList.contains('i18n-pendiente'), 'al terminar de cargar la página ya se muestra');
    const reglas = [...document.styleSheets].flatMap(h => { try { return [...h.cssRules]; } catch (e) { return []; } });
    ck(reglas.some(r => /i18n-pendiente/.test(r.selectorText || '') && /hidden/.test(r.cssText)), 'hay una regla que oculta la página mientras se traduce');

    // Presentación de entrada (solo aparece una vez por sesión)
    ck(I18N.tx('Saltar intro') === 'Skip intro', 'el botón de la presentación se traduce');
    ck(I18N.tx('Presentación de Salón Brisas del Norte') === 'Salón Brisas del Norte intro', 'la etiqueta de la presentación se traduce');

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

    // Títulos animados
    I18N.set('en');
    const h1 = $('[data-view="home"] h1.fx-title');
    const wi = [...h1.querySelectorAll('.wi')];
    ck(h1.textContent.replace(/\s+/g, ' ').trim() === 'Celebrate with the breeze of the mountains', 'el título principal se traduce: ' + h1.textContent.trim());
    ck(wi.length === 7 && wi.every((x, i) => x.style.getPropertyValue('--i') == i), 'el título en inglés conserva la animación palabra por palabra');
    ck(h1.querySelector('em .wi') && h1.querySelector('em').textContent.trim() === 'breeze', 'el resaltado del título se conserva en inglés');
    ck(h1.classList.contains('fx-title'), 'el título conserva su clase de animación');

    // Horario
    ck(/\(El Salvador time\)/.test($('[data-view="contacto"]').textContent), 'el horario dice (El Salvador time)');
    ck(/8:00 a\.m\. to 6:00 p\.m\. \(El Salvador time\)/.test($('[data-view="paquetes"]').textContent), 'la pregunta de visitas dice (El Salvador time)');
    ck(/The Spanish version of these policies is the governing version\./.test($('[data-view="politicas"]').textContent), 'las políticas avisan que rige la versión en español');
    I18N.set('es');
    ck(/\(hora de El Salvador\)/.test($('[data-view="contacto"]').textContent), 'en español el horario dice (hora de El Salvador)');
    ck(/8:00 a\.m\. a 6:00 p\.m\. \(hora de El Salvador\)/.test($('[data-view="paquetes"]').textContent), 'en español la pregunta de visitas dice (hora de El Salvador)');
    const nota = [...document.querySelectorAll('[data-view="politicas"] *')].find(e => /versión en español/.test(e.textContent) && !e.children.length);
    ck(!nota || nota.offsetParent === null, 'en español no se muestra la nota de la versión que rige');

    // Texto que el código cambia con EN activo
    I18N.set('en');
    const d = document.createElement('p'); d.textContent = 'Inicio'; $('main').appendChild(d); await w(30);
    ck(d.textContent === 'Home', 'lo que se agrega con EN se traduce');
    d.textContent = 'Contacto'; await w(30);
    ck(d.textContent === 'Contact', 'lo que el código reescribe con EN se traduce');
    I18N.set('es');
    ck(d.textContent === 'Contacto', 'al volver a ES queda el último texto en español');
    d.remove();

    // Dos cambios seguidos a la misma etiqueta
    I18N.set('en');
    const bur = $('#hamburger');
    bur.setAttribute('aria-label', 'Cerrar menú'); bur.setAttribute('aria-label', 'Abrir menú'); await w(30);
    ck(bur.getAttribute('aria-label') === 'Open menu', 'dos cambios seguidos quedan en inglés: ' + bur.getAttribute('aria-label'));
    I18N.set('es');
    ck(bur.getAttribute('aria-label') === 'Abrir menú', 'tras dos cambios seguidos vuelve el último texto en español: ' + bur.getAttribute('aria-label'));

    // Porcentajes
    ck(I18N.tx('30 %') === '30%', 'los porcentajes se escriben al estilo inglés (30%)');

    // Si la traducción falla, el sitio sigue en español y visible
    const split = FX.splitTitle;
    FX.splitTitle = () => { throw new Error('falla simulada'); };
    document.documentElement.classList.add('i18n-pendiente');
    let lanzo = false;
    try { I18N.set('en'); } catch (e) { lanzo = true; }
    FX.splitTitle = split;
    ck(!lanzo, 'una falla al traducir no rompe el sitio');
    ck(I18N.lang() === 'es' && document.documentElement.lang === 'es', 'tras una falla el sitio queda en español');
    ck(!document.documentElement.classList.contains('i18n-pendiente'), 'tras una falla la página se muestra');
    const dif = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(Math.max(0, i - 80), i + 60) + ' ≠ ' + b.slice(Math.max(0, i - 80), i + 60); };
    const mainFalla = html('main');
    ck(mainFalla === mainES, 'tras una falla el contenido queda en español intacto: ' + dif(mainES, mainFalla));

    // Opciones y campos
    location.hash = '#/contacto'; await w(200);
    $('#newRequest').click(); location.hash = '#/contacto'; await w(100);
    $('#fName').value = 'Boda';
    I18N.set('en');
    const op = [...$('#fType').options];
    ck(op.map(o => o.value).join('|') === 'Boda|Quince años|Evento corporativo|Graduación|Reunión familiar|Otro', 'los valores de Tipo de evento siguen en español');
    ck(op[0].textContent === 'Wedding', 'el texto visible de la opción está en inglés');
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
      set('fType', 'Quince años'); set('fMsg', 'Reunión familiar'); $('#fTerms').checked = true;
      let cuerpo = null;
      window.fetch = (url, opt) => { if (opt && opt.method === 'POST') { cuerpo = new URLSearchParams(opt.body); return Promise.resolve(new Response('{"ok":true}')); } return original(url, opt); };
      $('#contactForm').requestSubmit(); await w(150);
      window.fetch = original;
      const sinFolio = s => String(s || '').replace(/BN-\d+/g, 'BN-X');
      const datos = cuerpo ? [...cuerpo].filter(([k]) => k !== 'folio').map(([k, v]) => k + '=' + v).join('&') : null;
      return { datos, wa: sinFolio(decodeURIComponent($('#waConfirm').href)) };
    };
    const es = await enviar('es'), en = await enviar('en');
    const dd = k => { const dt = [...document.querySelectorAll('#summaryList dt')].find(x => x.textContent === k); return dt && dt.nextElementSibling; };
    ck(dd('Event') && dd('Event').textContent === 'Quinceañera', 'el resumen en inglés muestra el tipo de evento traducido');
    ck(dd('Package') && dd('Package').textContent === 'Celebration Package ($1,180 USD)', 'el resumen en inglés muestra el paquete traducido');
    ck(dd('Date') && /^[A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, \d{4}$/.test(dd('Date').textContent), 'el resumen en inglés muestra la fecha en inglés: ' + (dd('Date') && dd('Date').textContent));
    ck(dd('Message') && dd('Message').textContent === 'Reunión familiar', 'un mensaje igual a una frase del diccionario no se traduce');
    ck(['Name', 'Email', 'Phone', 'Message'].every(k => dd(k) && dd(k).hasAttribute('data-i18n-skip')), 'nombre, correo, teléfono y mensaje no se traducen');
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
