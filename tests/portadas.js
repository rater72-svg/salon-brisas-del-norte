// Portadas de página con efecto al hacer scroll (Quiénes somos, Paquetes, Galería, Contacto)
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const de = document.documentElement; de.style.scrollBehavior = 'auto';
  const ir = y => { scrollTo({ top: y, behavior: 'instant' }); dispatchEvent(new Event('scroll')); return w(150); };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAGINAS = { 'quienes-somos': 'parallax', paquetes: 'zoom', galeria: 'recoger', contacto: 'enfoque' };

  for (const [vista, efecto] of Object.entries(PAGINAS)) {
    location.hash = '#/' + vista; await w(600); await ir(0);
    const view = document.querySelector(`.view[data-view="${vista}"]`);
    const h = view.querySelector('.page-hero');
    ck(h && view.firstElementChild === h, `${vista}: la página empieza con su portada`);
    if (!h) continue;
    ck(h.dataset.scroll === efecto, `${vista}: efecto «${efecto}» (tiene «${h.dataset.scroll}»)`);
    const img = h.querySelector('.ph-media img');
    await new Promise(ok => { if (!img || img.complete) return ok(); img.onload = img.onerror = ok; setTimeout(ok, 4000); });
    ck(img && img.getAttribute('src') && img.alt, `${vista}: foto de portada con descripción`);
    ck(img && img.complete && img.naturalWidth > 0, `${vista}: la foto de portada carga`);
    ck(h.querySelector('h1') && h.querySelector('.kicker'), `${vista}: título y antetítulo sobre la portada`);
    ck(getComputedStyle(img).animationName === 'kenburns' || reduce, `${vista}: la foto tiene el zoom lento`);
    if (reduce) continue;

    ck(parseFloat(h.style.getPropertyValue('--sp') || 0) < 0.05, `${vista}: arriba de todo, la portada está completa`);
    const media = h.querySelector('.ph-media'), texto = h.querySelector('.container');
    ck(getComputedStyle(texto).opacity === '1', `${vista}: arriba de todo, el título se ve completo`);

    // A media portada
    const cab = document.querySelector('.site-header').offsetHeight;
    await ir(h.offsetHeight / 2 + h.getBoundingClientRect().top + scrollY - cab);
    const sp = parseFloat(h.style.getPropertyValue('--sp'));
    ck(sp > 0.35 && sp < 0.65, `${vista}: a media portada el avance es cercano a 0.5 (${sp})`);
    ck(parseFloat(getComputedStyle(texto).opacity) < 0.6, `${vista}: el título se desvanece al bajar`);
    const t = getComputedStyle(media).transform, m = new DOMMatrix(t === 'none' ? undefined : t);
    if (efecto === 'parallax') ck(m.m42 > 10, 'Quiénes somos: la foto baja más lento que la página: ' + m.m42);
    if (efecto === 'zoom') ck(m.a > 1.08, 'Paquetes: la foto se acerca: ' + m.a);
    if (efecto === 'recoger') ck(/inset\(/.test(getComputedStyle(h).clipPath) && !/inset\(0px 0px 0px 0px\)/.test(getComputedStyle(h).clipPath), 'Galería: la portada se recoge: ' + getComputedStyle(h).clipPath);
    if (efecto === 'enfoque' && innerWidth > 640) ck(/blur\((\d|\.)/.test(getComputedStyle(media).filter) && parseFloat(getComputedStyle(media).filter.replace(/[^\d.]/g, '')) > 1, 'Contacto: la foto se desenfoca: ' + getComputedStyle(media).filter);
    await ir(0);
  }

  // Volver a una página ya bajada no deja la portada a medio efecto
  location.hash = '#/paquetes'; await w(600); await ir(400);
  location.hash = '#/galeria'; await w(600); await ir(0);
  location.hash = '#/paquetes'; await w(700);
  if (!reduce) ck(parseFloat(document.querySelector('[data-view=paquetes] .page-hero').style.getPropertyValue('--sp') || 0) < 0.05, 'al volver a Paquetes, la portada está completa');

  // En Contacto el calendario, por donde empieza la reserva, asoma en la primera pantalla
  location.hash = '#/contacto'; await w(600); await ir(0);
  ck(document.getElementById('calCard').getBoundingClientRect().top < innerHeight * .75, 'en Contacto el calendario se ve en la primera pantalla');
  location.hash = '#/home';
  return { ok: fallos.length === 0, fallos };
})();
