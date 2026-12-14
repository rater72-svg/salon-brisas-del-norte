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

  // Se lee index.html (no la página en vivo: algunas extensiones reemplazan el ícono de la pestaña)
  const src = new DOMParser().parseFromString(await (await fetch('/index.html?' + Date.now())).text(), 'text/html');
  const iconos = [...src.querySelectorAll('link[rel="icon"]')].map(l => l.getAttribute('href'));
  ck(iconos.some(h => /favicon\.png/.test(h)), 'ícono de pestaña con la montaña');
  ck(iconos.some(h => /favicon-32\.png/.test(h)), 'ícono de pestaña de 32 px');
  ck(!!src.querySelector('link[rel="apple-touch-icon"]'), 'ícono para celulares');
  for (const f of ['logo.png', 'favicon.png', 'favicon-32.png', 'apple-touch-icon.png', 'logo-marca.webp', 'logo-intro.webp']) {
    const r = await fetch('/assets/' + f); ck(r.ok, 'archivo assets/' + f);
  }
  // El ícono debe tener fondo azul de marca sólido para verse en pestañas claras y oscuras
  for (const f of ['favicon.png', 'favicon-32.png', 'apple-touch-icon.png']) {
    const img = new Image(); img.src = '/assets/' + f + '?' + Date.now();
    if (!await img.decode().then(() => true, () => false)) continue;
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const [r, g, b, a] = x.getImageData(Math.floor(c.width / 2), Math.floor(c.height * 0.12), 1, 1).data;
    ck(a === 255 && r < 20 && Math.abs(g - 62) < 20 && Math.abs(b - 143) < 20, `${f}: fondo azul #003E8F sólido (es ${r},${g},${b},${a})`);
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
