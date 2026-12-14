// Prueba del logo oficial (imagen del cliente). Devuelve {ok, fallos}.
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const loaded = async img => { if (!img) return false; if (!img.complete) await new Promise(r => { img.onload = img.onerror = r; }); return img.naturalWidth > 0; };

  for (const [sel, donde] of [['.site-header .logo', 'encabezado'], ['.site-footer .logo', 'pie']]) {
    const l = $(sel);
    ck(!!l, `logo en ${donde}`);
    if (!l) continue;
    const img = l.querySelector('img.logo-img');
    ck(img && /logo-marca\.webp/.test(img.src), `imagen de la montaña en ${donde}`);
    ck(await loaded(img), `la imagen carga en ${donde}`);
    ck(img && img.getAttribute('alt') === '', `imagen decorativa (el enlace ya tiene nombre) en ${donde}`);
    const t = l.querySelector('.logo-word');
    ck(t && /BRISAS/.test(t.textContent) && /DEL NORTE/.test(t.textContent), `texto BRISAS / DEL NORTE en ${donde}`);
    ck(l.getAttribute('aria-label') === 'Salón Brisas del Norte, ir al inicio', `etiqueta accesible en ${donde}`);
    ck(!l.querySelector('svg.logo-svg'), `sin el logo provisional en ${donde}`);
  }
  const hdrImg = $('.site-header .logo-img');
  ck(hdrImg && hdrImg.getBoundingClientRect().height >= 34, 'montaña del encabezado de buen tamaño');

  const fav = document.querySelector('link[rel="icon"]');
  ck(fav && /favicon\.png/.test(fav.href), 'ícono de pestaña con la montaña');
  ck(!!document.querySelector('link[rel="apple-touch-icon"]'), 'ícono para celulares');
  for (const f of ['logo.png', 'favicon.png', 'logo-marca.webp', 'logo-intro.webp']) {
    const r = await fetch('/assets/' + f); ck(r.ok, 'archivo assets/' + f);
  }

  // Intro: logo completo
  MG.playIntro(); await w(200);
  const ii = $('#intro img.intro-img');
  ck(ii && /logo-intro\.webp/.test(ii.src), 'intro muestra el logo completo');
  ck(await loaded(ii), 'logo de la intro carga');
  ck(ii && ii.alt === 'Salón Brisas del Norte', 'logo de la intro con texto alternativo');
  $('#introSkip') && $('#introSkip').click();
  for (let i = 0; i < 30 && $('#intro'); i++) await w(100);
  ck(!$('#intro'), 'intro se cierra');

  ck(document.documentElement.scrollWidth <= innerWidth, 'sin desborde horizontal');
  return { ok: fallos.length === 0, fallos };
})()
