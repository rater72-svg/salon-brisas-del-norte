// Comprueba que index.html no tenga CSS ni JS en línea y que todo archivo enlazado exista. Devuelve {ok, fallos}.
(async () => {
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const html = await (await fetch('/index.html?' + Date.now())).text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  ck(doc.querySelectorAll('style').length === 0, 'index.html todavía tiene <style> en línea');
  const inline = [...doc.querySelectorAll('script:not([src])')].filter(s => s.textContent.trim());
  ck(inline.length === 0, 'index.html todavía tiene ' + inline.length + ' <script> en línea');
  const css = [...doc.querySelectorAll('link[rel=stylesheet]')].map(l => l.getAttribute('href')).filter(h => !/^https?:/.test(h));
  const js = [...doc.querySelectorAll('script[src]')].map(s => s.getAttribute('src')).filter(h => !/^https?:/.test(h));
  ck(css.length >= 5, 'pocos archivos CSS locales: ' + css.length);
  ck(js.length >= 5, 'pocos archivos JS locales: ' + js.length);
  for (const f of [...css, ...js]) {
    const r = await fetch('/' + f + '?' + Date.now());
    ck(r.ok, 'no existe ' + f);
    if (r.ok) ck((await r.text()).trim().length > 0, 'vacío ' + f);
  }
  // Las hojas cargadas en la página deben ser todas las enlazadas, sin errores
  const cargadas = [...document.styleSheets].map(s => s.href || '').filter(h => h.startsWith(location.origin));
  for (const f of css) ck(cargadas.some(h => h.includes(f)), 'la página no cargó ' + f);
  ck(typeof PHOTOS !== 'undefined' && PHOTOS.length >= 24, 'datos PHOTOS no disponibles');
  ck(document.querySelectorAll('#gallery .g-item').length === PHOTOS.length, 'la galería no se generó');
  return { ok: fallos.length === 0, fallos, css, js };
})()
