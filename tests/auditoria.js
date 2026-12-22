// Hallazgos de la auditoría de seguridad y accesibilidad
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const src = new DOMParser().parseFromString(await (await fetch('/index.html?' + Date.now())).text(), 'text/html');
  const guardado = localStorage.getItem('idioma');
  try {
    I18N.set('es');
    // Seguridad
    const csp = src.querySelector('meta[http-equiv="Content-Security-Policy"]');
    const c = csp ? csp.content : '';
    ck(!!csp, 'hay política de seguridad de contenido (CSP)');
    for (const d of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", 'https://script.google.com', 'https://script.googleusercontent.com'])
      ck(c.includes(d), 'la CSP incluye ' + d);
    ck(!/script-src[^;]*'unsafe-inline'/.test(c) && !/'unsafe-eval'/.test(c), 'la CSP no permite scripts en línea ni eval');
    ck(src.querySelector('meta[name="referrer"]')?.content === 'strict-origin-when-cross-origin', 'política de referencia');
    const anime = src.querySelector('script[src*="animejs"]');
    ck(anime && /^sha384-/.test(anime.integrity) && anime.crossOrigin === 'anonymous', 'anime.js con verificación de integridad');
    ck(src.querySelector('iframe')?.getAttribute('referrerpolicy') === 'strict-origin-when-cross-origin', 'el mapa limita lo que envía a Google');
    let errores = 0; const contar = () => errores++;
    window.addEventListener('error', contar);
    location.hash = '#/home?s=[[['; await w(200);
    location.hash = '#/home?s=' + encodeURIComponent('#cifras'); await w(200);
    window.removeEventListener('error', contar);
    ck(errores === 0, 'una dirección con ?s= inválido no provoca errores');

    // Accesibilidad
    const reservar = $('.site-header a.btn[href="#/contacto"]');
    ck(reservar && reservar.getAttribute('aria-label') === 'Reservar fecha', 'el botón Reservar fecha del encabezado tiene nombre');
    ck(reservar && reservar.querySelector('svg')?.getAttribute('aria-hidden') === 'true', 'su ícono es decorativo');
    location.hash = '#/contacto'; await w(400);
    const form = $('#contactForm');
    for (const id of ['fName', 'fEmail', 'fPhone', 'fDate', 'fGuests', 'fPkg', 'fType', 'fMsg', 'fTerms']) {
      const el = document.getElementById(id), msg = el.closest('.field')?.querySelector('.error-msg') || el.closest('.check, .field-check, label')?.parentElement?.querySelector('.error-msg');
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/);
      ck(msg && msg.id && ids.includes(msg.id), 'el campo ' + id + ' anuncia su mensaje de error');
    }
    for (const [id, max] of [['fName', 100], ['fEmail', 254], ['fPhone', 30]]) ck(+document.getElementById(id).maxLength === max, 'largo máximo en ' + id);
    irPaso(2); // la casilla está en el último paso
    const t = $('#fTerms').getBoundingClientRect(); irPaso(0);
    ck(t.width >= 24 && t.height >= 24, 'casilla de políticas de al menos 24 px: ' + Math.round(t.width));
    // evento inválido desde la dirección
    const tipo = $('#fType'); const antes = tipo.value; tipo.value = 'no-existe';
    ck(typeof RULES.fType === 'function' && RULES.fType(tipo.value) === false && RULES.fType('Boda') === true, 'el tipo de evento se valida');
    tipo.value = antes || 'Boda';
    // encabezados
    for (const v of ['paquetes', 'politicas', 'home']) {
      location.hash = '#/' + v; await w(300);
      let prev = 1; const saltos = [];
      for (const h of [...document.querySelectorAll(`[data-view="${v}"] h1, [data-view="${v}"] h2, [data-view="${v}"] h3, [data-view="${v}"] h4, .site-footer h2, .site-footer h3, .site-footer h4`)]) {
        if (h.closest('[hidden]')) continue; const n = +h.tagName[1]; if (n > prev + 1) saltos.push(h.tagName + ' ' + h.textContent.trim().slice(0, 20)); prev = n;
      }
      ck(saltos.length === 0, 'encabezados sin saltos en ' + v + ': ' + saltos.join(', '));
    }
    // foco visible en los visores oscuros
    const regla = sel => [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } })
      .flatMap(r => r.cssRules && r.cssRules.length ? [...r.cssRules] : [r]).filter(r => r.selectorText && r.selectorText.includes(sel)).map(r => r.style.outlineColor || r.style.outline).join(' ');
    ck(/ice|255|white|#fff/i.test(regla('.lightbox :focus-visible')), 'foco claro dentro del visor de fotos');
    ck(/ice|255|white|#fff/i.test(regla('.story-viewer :focus-visible')), 'foco claro dentro del visor de historias');
    // inglés
    I18N.set('en'); await w(100);
    ck(reservar.getAttribute('aria-label') === 'Book a date', 'nombre del botón en inglés');
  } finally {
    I18N.set('es'); location.hash = '#/home';
    if (guardado === null) localStorage.removeItem('idioma'); else localStorage.setItem('idioma', guardado);
  }
  return { ok: fallos.length === 0, fallos };
})()
