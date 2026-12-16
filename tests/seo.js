// Tarjeta al compartir (Open Graph) y datos para buscadores (JSON-LD)
window.__prueba = (async () => {
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const meta = (k) => (document.querySelector(`meta[property="${k}"], meta[name="${k}"]`) || {}).content || '';
  const abs = u => /^https:\/\/[^/]+\//.test(u);

  // Open Graph
  for (const k of ['og:type', 'og:site_name', 'og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'og:locale', 'twitter:card'])
    ck(meta(k), 'falta ' + k);
  ck(abs(meta('og:url')), 'og:url debe ser una dirección completa con https');
  ck(abs(meta('og:image')), 'og:image debe ser una dirección completa con https (WhatsApp no acepta rutas relativas)');
  ck(meta('og:title').length <= 60, 'og:title muy largo para la tarjeta: ' + meta('og:title').length);
  ck(meta('og:description').length <= 160, 'og:description muy larga: ' + meta('og:description').length);
  ck(meta('twitter:card') === 'summary_large_image', 'twitter:card debe ser summary_large_image');
  const canon = (document.querySelector('link[rel="canonical"]') || {}).href || '';
  ck(document.querySelectorAll('link[rel="canonical"]').length === 1, 'debe haber un solo enlace canonical');
  const host = u => { try { return new URL(u).host; } catch (e) { return ''; } };
  ck(host(meta('og:url')) && host(meta('og:url')) === host(canon), 'og:url y canonical apuntan a sitios distintos');

  // La imagen existe en el sitio, mide 1200×630 y pesa menos de 300 KB
  const ruta = new URL(meta('og:image'), location.href).pathname;
  const r = await fetch(ruta, { cache: 'no-store' });
  ck(r.ok && /image\/jpeg/.test(r.headers.get('content-type') || ''), 'no carga ' + ruta);
  const bytes = (await r.clone().arrayBuffer()).byteLength;
  ck(bytes < 300 * 1024, 'la imagen pesa ' + Math.round(bytes / 1024) + ' KB; WhatsApp prefiere menos de 300 KB');
  // onload y no decode(): decode() no termina si la pestaña está en segundo plano
  const img = new Image();
  await new Promise(ok => { img.onload = img.onerror = ok; img.src = ruta + '?' + Date.now(); setTimeout(ok, 5000); });
  ck(img.naturalWidth === 1200 && img.naturalHeight === 630, `la imagen mide ${img.naturalWidth}×${img.naturalHeight}, debe medir 1200×630`);
  ck(+meta('og:image:width') === img.naturalWidth && +meta('og:image:height') === img.naturalHeight, 'og:image:width/height no coinciden con la imagen');

  // JSON-LD
  const bloques = [...document.querySelectorAll('script[type="application/ld+json"]')];
  ck(bloques.length === 1, 'debe haber un bloque JSON-LD (hay ' + bloques.length + ')');
  let ld = {};
  try { ld = JSON.parse(bloques[0]?.textContent || '{}'); } catch (e) { fallos.push('el JSON-LD no es JSON válido: ' + e.message); }
  const tipos = [].concat(ld['@type'] || []);
  ck(ld['@context'] === 'https://schema.org', 'falta @context https://schema.org');
  ck(tipos.includes('EventVenue'), 'el tipo debe incluir EventVenue');
  ck(tipos.includes('LocalBusiness'), 'el tipo debe incluir LocalBusiness (para priceRange y horario)');
  const a = ld.address || {};
  ck(a['@type'] === 'PostalAddress' && a.streetAddress && a.addressLocality === 'Chalatenango' && a.addressCountry === 'SV', 'dirección incompleta');
  ck(document.body.textContent.includes('3ª Avenida Sur #14'), 'la dirección del sitio cambió: revisa el JSON-LD');
  const g = ld.geo || {};
  ck(typeof g.latitude === 'number' && g.latitude > 13 && g.latitude < 14.5 && typeof g.longitude === 'number' && g.longitude > -90.2 && g.longitude < -87.6,
     'las coordenadas no caen en El Salvador');
  ck(abs(ld.url || '') && host(ld.url) === host(canon), 'url del JSON-LD distinta del canonical');
  ck(ld.image === meta('og:image'), 'la imagen del JSON-LD no es la de og:image');

  // Coherencia con los datos del sitio
  const precios = PACKAGES.map(p => p.price), cap = Math.max(...PACKAGES.map(p => p.guests));
  const fmt = n => '$' + n.toLocaleString('en-US');
  ck((ld.priceRange || '').includes(fmt(Math.min(...precios))) && (ld.priceRange || '').includes(fmt(Math.max(...precios))),
     `priceRange (${ld.priceRange}) no coincide con los paquetes ${fmt(Math.min(...precios))} – ${fmt(Math.max(...precios))}`);
  ck(ld.maximumAttendeeCapacity === cap, `capacidad ${ld.maximumAttendeeCapacity}, los paquetes llegan a ${cap}`);
  const tel = (document.querySelector('a[href^="tel:"]') || {}).getAttribute?.('href')?.replace('tel:', '');
  ck(tel && (ld.telephone || '').replace(/[^+\d]/g, '') === tel, 'el teléfono del JSON-LD no es el del sitio');
  const redes = [...document.querySelectorAll('.site-footer a[href*="instagram.com"], .site-footer a[href*="facebook.com"], .site-footer a[href*="tiktok.com"]')].map(x => x.href.replace(/\/$/, ''));
  ck(redes.length === 3 && redes.every(u => (ld.sameAs || []).map(s => s.replace(/\/$/, '')).includes(u)), 'sameAs no tiene las redes del pie de página');
  const h = (ld.openingHoursSpecification || [])[0] || {};
  ck(h.opens === '08:00' && h.closes === '18:00' && (h.dayOfWeek || []).length === 6, 'horario distinto al de la página de Contacto');

  return { ok: fallos.length === 0, fallos };
})();
