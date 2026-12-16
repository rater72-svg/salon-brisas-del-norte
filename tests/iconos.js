// Íconos: una sola familia (Bootstrap Icons) salvo la marca
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const MARCA = ['i-logo', 'i-mountain'];
  const guardado = localStorage.getItem('idioma');
  try {
    I18N.set('es');
    const html = await (await fetch('/index.html?' + Date.now())).text();
    ck(/Bootstrap Icons/.test(html) && /MIT/.test(html), 'nota de licencia de Bootstrap Icons en el código');
    ck(!/bootstrap-icons(\.min)?\.css|bootstrap(\.min)?\.css/.test(html), 'sin hojas de estilo externas de Bootstrap');
    const simbolos = $$('svg defs symbol');
    const ajenos = simbolos.filter(s => !MARCA.includes(s.id) && !(s.getAttribute('viewBox') === '0 0 16 16' && s.dataset.bi));
    ck(ajenos.length === 0, 'todos los íconos (salvo la marca) son de Bootstrap: ' + ajenos.map(s => s.id).join(', '));
    ck(simbolos.every(s => !s.querySelector('script, foreignObject') && ![...s.querySelectorAll('*')].some(e => [...e.attributes].some(a => /^on/i.test(a.name)))), 'los íconos no traen código');
    const ids = new Set(simbolos.map(s => s.id));
    const usos = (raiz = document) => [...raiz.querySelectorAll('use')].map(u => (u.getAttribute('href') || '').slice(1)).filter(Boolean);
    for (const v of ['home', 'paquetes', 'galeria', 'contacto', 'politicas', 'quienes-somos']) {
      location.hash = '#/' + v; await w(120);
      const rotos = usos().filter(i => !ids.has(i));
      ck(rotos.length === 0, `en ${v} todos los íconos existen: ${[...new Set(rotos)].join(', ')}`);
    }
    const js = await (await fetch('/js/11-historias.js?' + Date.now())).text();
    ck(!/viewBox="0 0 24 24"/.test(js), 'los botones del visor de historias usan Bootstrap Icons');
    location.hash = '#/paquetes'; await w(120);
    const faq = $$('.faq summary');
    ck(faq.length >= 4 && faq.every(s => s.querySelector('svg[aria-hidden="true"] use[href="#i-question"]')), 'cada pregunta frecuente tiene su ícono');
    location.hash = '#/politicas'; await w(120);
    const h2 = $$('[data-view="politicas"] .legal h2');
    ck(h2.length === 8 && h2.every(h => h.querySelector('svg[aria-hidden="true"] use')), 'cada título de las políticas tiene ícono: ' + h2.length);
    ck(new Set(h2.map(h => h.querySelector('use') && h.querySelector('use').getAttribute('href'))).size === 8, 'íconos distintos en las políticas');
    location.hash = '#/home'; await w(120);
    ASIS.abrir();
    const chips = $$('.asis-chips button');
    ck(chips.length === 6 && chips.every(b => b.querySelector('svg[aria-hidden="true"] use')), 'las sugerencias del asistente llevan ícono');
    I18N.set('en'); await w(80);
    ck($$('.asis-chips button').every(b => b.querySelector('svg use')), 'también en inglés');
    ASIS.cerrar();
    I18N.set('es'); await w(50);
    ck($('.fab-wa use') && $('.fab-wa use').getAttribute('href') === '#i-chat', 'botón del asistente con ícono de chat');
  } finally {
    I18N.set('es');
    if (guardado === null) localStorage.removeItem('idioma'); else localStorage.setItem('idioma', guardado);
  }
  return { ok: fallos.length === 0, fallos };
})()
