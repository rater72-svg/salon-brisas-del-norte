// Reglas tipográficas: Fraunces 300 solo en tamaño grande, cursiva solo en citas y en el énfasis
// de los títulos, sin Jakarta 500, y solo se cargan los pesos que se usan. Devuelve {ok, fallos}.
(async () => {
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const MIN_LIGHT = 28;                                   /* px desde los que se permite Fraunces 300 */
  const ITALIC_OK = '.t-serif em, .testimonial p, .st-quote, .sv-caption q';
  const name = el => (el.id ? '#' + el.id : el.tagName.toLowerCase()) + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '');
  // Recorre todas las vistas (también las ocultas: el estilo calculado vale igual)
  const withText = [...document.querySelectorAll('body *')].filter(el =>
    !el.closest('svg, script, style, .intro') && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
  const malos = { light: new Set(), italic: new Set(), w500: new Set() };
  for (const el of withText) {
    const c = getComputedStyle(el), serif = /Fraunces/.test(c.fontFamily), size = parseFloat(c.fontSize);
    if (serif && c.fontWeight === '300' && size < MIN_LIGHT) malos.light.add(`${name(el)} (${size}px)`);
    if (serif && c.fontStyle === 'italic' && !el.closest(ITALIC_OK)) malos.italic.add(name(el));
    if (!serif && c.fontWeight === '500') malos.w500.add(name(el));
  }
  ck(!malos.light.size, `Fraunces 300 bajo ${MIN_LIGHT}px: ${[...malos.light].slice(0, 8).join(', ')}`);
  ck(!malos.italic.size, `cursiva fuera de citas/énfasis: ${[...malos.italic].slice(0, 8).join(', ')}`);
  ck(!malos.w500.size, `Jakarta 500 en uso: ${[...malos.w500].slice(0, 8).join(', ')}`);
  // Hojas de estilo propias: ningún font-weight:500
  for (const href of [...document.querySelectorAll('link[rel=stylesheet][href^="css/"]')].map(l => l.getAttribute('href'))) {
    const t = await (await fetch(href + '?' + Date.now())).text();
    ck(!/font-weight:\s*500/.test(t), `${href} todavía declara font-weight:500`);
  }
  // Carga de fuentes: exactamente los pesos usados
  const gf = [...document.querySelectorAll('link[href*="fonts.googleapis.com/css2"]')].map(l => decodeURIComponent(l.href))[0] || '';
  ck(/Plus\+Jakarta\+Sans:wght@400;600;700;800(&|$)/.test(gf), 'Jakarta debe cargar solo 400;600;700;800');
  ck(/Fraunces:ital,opsz,wght@0,9\.\.144,300;0,9\.\.144,400;0,9\.\.144,600;1,9\.\.144,300;1,9\.\.144,400(&|$)/.test(gf), 'Fraunces debe cargar 300, 400 y 600 rectas y 300 y 400 cursivas');
  // El estilo de las citas sigue en cursiva (no se perdió por accidente)
  const q = document.querySelector('.st-quote');
  ck(q && getComputedStyle(q).fontStyle === 'italic' && getComputedStyle(q).fontWeight === '400', 'la reseña de historias debe ser cursiva 400');
  const h = document.querySelector('#home-title em');
  ck(h && getComputedStyle(h).fontStyle === 'italic', 'el énfasis de los títulos debe seguir en cursiva');
  return { ok: fallos.length === 0, fallos };
})()
