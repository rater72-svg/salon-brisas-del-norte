// Galería · "Experiencias vividas": historias de clientes con video, collage y visor tipo historias. Devuelve {ok, fallos}.
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const key = k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  location.hash = '#/galeria'; await w(500);
  const view = $('.view[data-view="galeria"]');
  const sec = $('.stories-sec', view);
  ck(sec, 'falta la sección de historias en la galería'); if (!sec) return { ok: false, fallos };
  ck(/ilustrativ/i.test(sec.textContent), 'falta la nota de historias ilustrativas');

  const stories = $$('.story', sec);
  ck(stories.length >= 4, 'debe haber al menos 4 historias (hay ' + stories.length + ')');
  ck($$('.st-ring', sec).length === stories.length, 'un aro por historia');
  for (const [i, s] of stories.entries()) {
    const v = $('video', s);
    ck(v && v.muted && v.playsInline && !v.hasAttribute('autoplay'), `historia ${i + 1}: video muted, playsinline, sin autoplay`);
    if (v) {
      const r = await fetch(v.querySelector('source').src, { method: 'HEAD' });
      ck(r.ok && /video/.test(r.headers.get('content-type') || ''), `historia ${i + 1}: no carga el video`);
      const img = new Image(); img.src = v.poster;
      ck(await img.decode().then(() => true, () => false), `historia ${i + 1}: no carga la portada`);
    }
    s.scrollIntoView({ block: 'center', behavior: 'instant' }); await w(1100);
    const pols = $$('.polaroid', s);
    ck(pols.length >= 3, `historia ${i + 1}: el collage necesita 3 o más fotos`);
    ck(new Set(pols.map(p => getComputedStyle(p).transform)).size >= 2, `historia ${i + 1}: las fotos del collage deben estar giradas de forma distinta`);
    ck($('.st-quote', s) && $('.st-quote', s).textContent.length > 40, `historia ${i + 1}: falta la reseña`);
    ck($$('.st-stars svg, .st-stars span', s).length === 5 || /★{5}/.test($('.st-stars', s)?.textContent || ''), `historia ${i + 1}: faltan las 5 estrellas`);
    ck($('.st-name', s)?.textContent.trim(), `historia ${i + 1}: falta el nombre`);
  }
  ck(new Set(stories.map(s => getComputedStyle($('.st-media', s)).order)).size >= 2 ||
     new Set(stories.map(s => getComputedStyle(s).flexDirection + getComputedStyle(s).gridTemplateAreas)).size >= 2,
     'las historias deben alternar su disposición');

  // Vista previa: el video corre al pasar el cursor
  const s0 = stories[0], v0 = $('video', s0);
  s0.scrollIntoView({ block: 'center', behavior: 'instant' }); await w(400);
  $('.st-phone', s0).dispatchEvent(new MouseEvent('mouseenter'));
  $('.st-phone', s0).dispatchEvent(new PointerEvent('pointerenter'));
  await w(900);
  ck(!v0.paused, 'la vista previa no se reproduce al pasar el cursor');
  $('.st-phone', s0).dispatchEvent(new MouseEvent('mouseleave'));
  $('.st-phone', s0).dispatchEvent(new PointerEvent('pointerleave'));
  await w(300);
  ck(v0.paused, 'la vista previa debe pausarse al salir el cursor');

  // Visor: abrir desde el aro de la 2.ª historia
  const ring = $$('.st-ring', sec)[1]; ring.focus(); ring.click(); await w(700);
  const sv = $('.story-viewer');
  ck(sv && sv.classList.contains('open') && sv.getAttribute('aria-modal') === 'true', 'el visor no se abre como diálogo');
  if (sv && sv.classList.contains('open')) {
    ck(document.body.style.overflow === 'hidden', 'el fondo debe bloquear el scroll');
    const segs = $$('.sv-seg', sv);
    const nFotos = $$('.polaroid', stories[1]).length;
    ck(segs.length === nFotos + 1, `segmentos: ${segs.length}, esperado ${nFotos + 1}`);
    ck($('.sv-name', sv).textContent.trim() === $('.st-name', stories[1]).textContent.trim(), 'el visor abrió otra historia');
    const vv = $('.sv-slide.on video', sv);
    ck(vv && !vv.paused, 'el primer segmento (video) no se reproduce');
    const fill = () => parseFloat(getComputedStyle($$('.sv-seg i', sv)[0]).width) / $$('.sv-seg', sv)[0].clientWidth;
    const f1 = fill(); await w(800); const f2 = fill();
    ck(f2 > f1, 'la barra de progreso no avanza');
    // Pausa
    $('.sv-pause', sv).click(); await w(150); const p1 = fill(); await w(700);
    ck(Math.abs(fill() - p1) < 0.01, 'la pausa no detiene el progreso');
    ck($('.sv-pause', sv).getAttribute('aria-pressed') === 'true', 'el botón de pausa no actualiza su estado');
    $('.sv-pause', sv).click();
    // Siguiente
    key('ArrowRight'); await w(500);
    ck($('.sv-slide.on img', sv), 'flecha derecha debe pasar a una foto');
    ck(segs[0].classList.contains('done'), 'el segmento anterior debe quedar completo');
    // Avanzar hasta el final pasa a la siguiente historia
    for (let i = 0; i < nFotos; i++) { key('ArrowRight'); await w(300); }
    await w(300);
    ck($('.sv-name', sv).textContent.trim() === $('.st-name', stories[2]).textContent.trim(), 'al terminar debe pasar a la siguiente historia');
    // Cerrar
    key('Escape'); await w(400);
    ck(!sv.classList.contains('open'), 'Escape no cierra el visor');
    ck(document.body.style.overflow === '', 'el scroll del fondo no se restauró');
    ck($$('.story-viewer video').every(v => v.paused), 'los videos del visor deben pausarse al cerrar');
    ck(document.activeElement === ring, 'el foco debe volver al aro');
  }

  // Abrir desde una polaroid empieza en esa foto
  const pol = $$('.polaroid', stories[0])[1]; pol.click(); await w(500);
  ck($('.story-viewer.open .sv-slide.on img'), 'una polaroid debe abrir el visor en su foto');
  ck($$('.story-viewer .sv-seg')[2]?.classList.contains('on'), 'la 2.ª polaroid debe abrir en el segmento 2 (el 0 es el video)');
  key('Escape'); await w(300);

  ck(document.documentElement.scrollWidth <= innerWidth + 1, 'hay desbordamiento horizontal');
  location.hash = '#/home'; window.scrollTo({ top: 0, behavior: 'instant' });
  return { ok: fallos.length === 0, fallos };
})()
