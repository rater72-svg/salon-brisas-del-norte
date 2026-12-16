// Efectos suaves al hacer scroll
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const html = document.documentElement;
  const guardado = localStorage.getItem('idioma');
  html.style.scrollBehavior = 'auto';
  const hasta = async (cond, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { if (cond()) return true; await w(50); } return cond(); };
  const ver = async el => {
    for (let i = 0; i < 8; i++) {
      el.scrollIntoView({ block: 'center' }); await w(60);
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.8 && r.bottom > 0) return;
    }
  };
  try {
    I18N.set('es');
    location.hash = '#/galeria'; await w(150); scrollTo(0, 0); location.hash = '#/home'; await w(300);

    const grupos = ['.listing-body .ed-rows', '.amenities', '.listing-body .chips', '.book-steps', '#miniPkgs', '#reviews .cards-3', '[data-view=home] .nums',
      '.ed-cols', '.events-row', '.standards .ed-rows', '[data-view=quienes-somos] .nums', '.faq', '.contact-info'];
    grupos.forEach(s => ck($(s) && $(s).hasAttribute('data-fx-group'), 'grupo con efecto: ' + s));
    ck($$('[data-view=home] .split-head p.muted').every(p => p.hasAttribute('data-fx')) && $('.listing-body .lead').hasAttribute('data-fx'), 'párrafos de introducción con efecto');
    ck(!$('#contactForm [data-fx], #contactForm[data-fx], #contactForm [data-fx-group]'), 'el formulario no se anima');

    // Antes de verse: oculto sin mover el diseño
    const reseñas = $('#reviews .cards-3'), tarjeta = reseñas.children[0];
    ck(tarjeta.classList.contains('fx-wait') && getComputedStyle(tarjeta).opacity === '0', 'las reseñas esperan ocultas antes de verse');
    const alto = reseñas.getBoundingClientRect().height;

    // Al verse: aparecen escalonadas y luego quedan limpias
    await ver(reseñas);
    await hasta(() => reseñas.children[2].style.getPropertyValue('--fxd'));
    const d = [...reseñas.children].map(c => parseFloat(c.style.getPropertyValue('--fxd')) || 0);
    ck(d[0] < d[1] && d[1] < d[2] && d[2] <= 600, 'retraso escalonado y corto: ' + d.join(','));
    const opFinal = el => { el.style.transition = 'none'; const o = getComputedStyle(el).opacity; el.style.transition = ''; return o; };
    const limpias = () => [...reseñas.children].every(c => !c.classList.contains('fx-wait') && !c.classList.contains('fx-go') && opFinal(c) === '1');
    ck(await hasta(limpias), 'las reseñas quedan visibles y sin clases temporales');
    ck(Math.abs(reseñas.getBoundingClientRect().height - alto) < 1, 'el efecto no cambia el alto de la sección');

    // Cifras
    const nums = $('[data-view=home] .nums');
    const finales = $$('[data-view=home] .nums b').map(b => b.dataset.count);
    ck(finales.join('|') === '200|40|4.97', 'las cifras guardan su valor final: ' + finales.join('|'));
    ck($$('.nums b').every(b => b.hasAttribute('data-i18n-skip')), 'las cifras no pasan por la traducción');
    await ver(nums);
    await hasta(() => $('[data-view=home] .nums b').textContent !== '200', 2000);
    const medio = $$('[data-view=home] .nums b').map(b => b.textContent);
    ck(medio[0] !== '200' && /^\d+$/.test(medio[0]), 'la cifra va contando: ' + medio.join('|'));
    ck(/^\d+\.\d{2}$/.test(medio[2]), 'el promedio cuenta con dos decimales: ' + medio[2]);
    ck(await hasta(() => $$('[data-view=home] .nums b').map(b => b.textContent).join('|') === '200|40|4.97'), 'las cifras terminan en su valor');
    location.hash = '#/quienes-somos'; await w(300);
    const nq = $('[data-view=quienes-somos] .nums'); await ver(nq);
    ck(await hasta(() => $$('[data-view=quienes-somos] .nums b').map(b => b.textContent).join('|') === '600+|200|4.97'), 'en Quiénes somos «600+» conserva el signo');

    // Volver a abrir la página repite el efecto
    location.hash = '#/home'; await w(250);
    ck($('#reviews .cards-3').children[0].classList.contains('fx-wait') || $('#reviews .cards-3').getBoundingClientRect().top < innerHeight, 'al volver a Inicio el efecto se prepara de nuevo');

    // Hover sigue funcionando después
    await ver($('#miniPkgs'));
    const tarjetaPkg = [...$$('#miniPkgs .mini-pkg')].find(c => !c.matches(':hover'));
    const finalSin = el => { el.style.transition = 'none'; const t = getComputedStyle(el).transform; el.style.transition = ''; return t; };
    ck(await hasta(() => !tarjetaPkg.classList.contains('fx-go') && !tarjetaPkg.classList.contains('fx-wait') && finalSin(tarjetaPkg) === 'none'), 'las tarjetas de paquetes terminan sin transform propio del efecto: ' + finalSin(tarjetaPkg) + ' ' + tarjetaPkg.className + ' ' + Math.round(tarjetaPkg.getBoundingClientRect().top));

    // En inglés
    I18N.set('en'); location.hash = '#/home'; await w(300);
    await ver($('[data-view=home] .nums'));
    ck(await hasta(() => $$('[data-view=home] .nums b').map(b => b.textContent).join('|') === '200|40|4.97'), 'en inglés las cifras terminan igual');
    I18N.set('es');

    // Durante la intro no se gasta el efecto
    html.classList.add('intro-on');
    location.hash = '#/galeria'; await w(100); location.hash = '#/home'; await w(200);
    const rv = $('#reviews .cards-3'); await ver(rv); await w(600);
    ck(rv.children[0].classList.contains('fx-wait'), 'con la intro encima las reseñas siguen esperando');
    html.classList.remove('intro-on'); FX.replay($('[data-view=home]'));
    ck(await hasta(() => !rv.children[0].classList.contains('fx-wait')), 'al terminar la intro las reseñas aparecen');

    // Impresión
    const reglas = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } });
    ck(reglas.some(r => r.media && r.media.mediaText.includes('print') && /fx-wait/.test(r.cssText)), 'al imprimir no queda nada oculto');

    // Movimiento reducido
    const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } })
      .filter(r => r.media && r.media.mediaText.includes('prefers-reduced-motion')).map(r => r.cssText).join(' ');
    ck(/fx-wait/.test(css), 'con movimiento reducido no se oculta nada');
  } finally {
    I18N.set('es');
    if (guardado === null) localStorage.removeItem('idioma'); else localStorage.setItem('idioma', guardado);
    html.style.scrollBehavior = ''; location.hash = '#/home'; scrollTo(0, 0);
  }
  return { ok: fallos.length === 0, fallos };
})()
