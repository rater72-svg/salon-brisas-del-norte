// Idioma: cobertura de la traducción
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const $ = s => document.querySelector(s);
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const ATTRS = ['placeholder', 'aria-label', 'alt', 'title'];
  const pendientes = new Map();
  const IGUALES = new Set(['Tu']);
  const original = window.fetch, ep = CONTACT.endpoint, guardado = localStorage.getItem('idioma'), nowReal = Date.now;

  function textos(){
    const out = new Set();
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()){
      const n = tw.currentNode, el = n.parentElement;
      if (el.closest('script, style, textarea, .lang-toggle, [data-i18n-skip]')) continue;
      const t = norm(n.nodeValue);
      if (/\p{L}/u.test(t)) out.add(t);
    }
    document.querySelectorAll('h1.fx-title, h2.fx-title').forEach(h => out.add(norm(h.textContent)));
    document.querySelectorAll(ATTRS.map(a => `[${a}]`).join(',')).forEach(el => {
      if (el.closest('.lang-toggle, [data-i18n-skip]')) return;
      ATTRS.forEach(a => { const v = el.getAttribute(a); if (v && /\p{L}/u.test(v)) out.add(norm(v)); });
    });
    out.add(norm(document.title));
    return out;
  }
  async function estado(nombre, accion){
    let acum = new Set();
    const foto = () => textos().forEach(t => acum.add(t));
    I18N.set('es'); await accion(foto); foto(); const es = acum;
    acum = new Set();
    I18N.set('en'); await w(30); foto();
    await accion(foto); await w(30); foto();
    [...acum].forEach(t => {
      if (es.has(t) && !I18N_EN.keep(t) && !IGUALES.has(t)) { if (!pendientes.has(t)) pendientes.set(t, nombre); }
    });
  }
  const fetchFechas = fechas => (url, opt) => {
    if (String(url).includes('accion=fechas')) return w(40).then(() => new Response(JSON.stringify({ ok: true, fechas })));
    return original(url, opt);
  };
  const enDias = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const reservada = enDias(20);

  try {
    CONTACT.endpoint = 'https://script.google.com/macros/s/PRUEBA/exec';
    window.fetch = fetchFechas([reservada]);

    for (const r of ROUTES) await estado('vista ' + r, async () => { location.hash = '#/' + r; await w(150); });

    await estado('galería: filtros', async () => {
      location.hash = '#/galeria'; await w(100);
      for (const b of document.querySelectorAll('#filters .filter')) { b.click(); await w(20); }
      $('#filters .filter').click(); await w(20);
    });
    await estado('visor de fotos', async foto => {
      $('#filters .filter').click(); await w(20);
      $('#gallery .g-item').click(); await w(30);
      for (let i = 0; i < PHOTOS.length; i++) { await w(0); foto(); $('#lbNext').click(); }
    });
    $('#lbClose').click();

    await estado('menú móvil', async () => { $('#hamburger').click(); await w(20); });
    $('#hamburger').click();

    await estado('abierto/cerrado', async () => {
      Date.now = () => Date.UTC(2026, 11, 14, 16); openStatus();
      Date.now = () => Date.UTC(2026, 11, 14, 3); openStatus();
      Date.now = nowReal;
    });

    await estado('cotización rápida', async () => {
      location.hash = '#/home'; await w(100);
      const g = $('#qqGuests'), d = $('#qqDate'), s = $('#qqPkg');
      s.value = 'esencial'; s.dispatchEvent(new Event('change'));
      g.value = '100'; s.value = 'esencial'; s.dispatchEvent(new Event('change')); await w(10);
      g.value = '300'; g.dispatchEvent(new Event('input')); await w(10);
      d.value = reservada; d.dispatchEvent(new Event('input')); await w(10);
      $('#quickQuote').requestSubmit(); await w(10);
      d.value = ''; g.value = '100'; g.dispatchEvent(new Event('input'));
    });

    await estado('calendario', async foto => {
      window.fetch = fetchFechas([reservada]); location.hash = '#/contacto'; await w(80);
      const cargando = CAL.load(); await w(0); foto(); await cargando; CAL.show(reservada); await w(20);
      window.fetch = () => Promise.reject(new Error('sin red')); await CAL.load(); await w(20);
      window.fetch = fetchFechas([reservada]); await CAL.load();
    });

    await estado('formulario: errores', async () => {
      $('#newRequest').click(); location.hash = '#/contacto?paquete=esencial'; await w(120);
      $('#fGuests').value = '150'; $('#fGuests').dispatchEvent(new Event('input'));
      $('#fDate').value = reservada; $('#fDate').dispatchEvent(new Event('input'));
      $('#contactForm').requestSubmit(); await w(30);
    });

    const llenar = () => {
      $('#newRequest').click(); location.hash = '#/contacto';
      $('#fName').value = 'María Hernández'; $('#fEmail').value = 'maria@ejemplo.com'; $('#fPhone').value = '+503 7000-1234';
      $('#fDate').value = enDias(45); $('#fPkg').value = 'celebracion'; $('#fGuests').value = '100';
      $('#fType').value = 'Boda'; $('#fMsg').value = 'Queremos una fiesta en el jardín.'; $('#fTerms').checked = true;
    };
    await estado('formulario: enviando y error de envío', async foto => {
      llenar(); await w(60);
      let soltar; window.fetch = (u, o) => o && o.method === 'POST' ? new Promise(r => { soltar = () => r(new Response('{"ok":false}')); }) : original(u, o);
      $('#contactForm').requestSubmit(); await w(30); foto();
      soltar(); await w(60);
    });
    await estado('formulario: éxito', async () => {
      llenar(); await w(60);
      window.fetch = (u, o) => o && o.method === 'POST' ? Promise.resolve(new Response('{"ok":true,"folio":"BN-123456"}')) : original(u, o);
      $('#contactForm').requestSubmit(); await w(80);
    });
    window.fetch = fetchFechas([reservada]);

    await estado('historias', async foto => {
      location.hash = '#/galeria'; await w(100);
      $('#storyRings .st-ring').click(); await w(60);
      $('.sv-pause') && $('.sv-pause').click(); await w(20);
      for (let i = 0; i < 16; i++) { foto(); $('#storyViewer .sv-tap-next').click(); await w(30); }
      const c = document.querySelector('#storyViewer .sv-close'); if (c) c.click(); await w(30);
    });
  } finally {
    window.fetch = original; CONTACT.endpoint = ep; Date.now = nowReal;
    I18N.set('es');
    if (guardado === null) localStorage.removeItem('idioma'); else localStorage.setItem('idioma', guardado);
    $('#newRequest').click(); location.hash = '#/home';
    CAL.load();
  }
  const fallos = [...pendientes].map(([t, n]) => `[${n}] ${t}`);
  return { ok: fallos.length === 0, total: fallos.length, fallos: fallos.slice(0, 80) };
})()
