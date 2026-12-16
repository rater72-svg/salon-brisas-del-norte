// Ken Burns suave, entrada escalonada de la portada, visor de fotos y ahorro de datos
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  const reglas = [...document.styleSheets].flatMap(sh => { try { return [...sh.cssRules]; } catch (e) { return []; } });
  const todas = rs => rs.flatMap(r => r.cssRules && r.cssRules.length ? [r, ...todas([...r.cssRules])] : [r]);

  // 1. Ken Burns: zoom máximo 1.06, desplazamiento horizontal, 15–20 s
  const kb = todas(reglas).find(r => r.type === CSSRule.KEYFRAMES_RULE && r.name === 'kenburns');
  const fin = kb && [...kb.cssRules].find(k => k.keyText === '100%' || k.keyText === 'to');
  ck(fin && /scale\(1\.06\)/.test(fin.style.transform) && /translateX\(/.test(fin.style.transform), 'Ken Burns debe terminar en scale(1.06) con desplazamiento horizontal: ' + (fin && fin.style.transform));
  location.hash = '#/home'; await w(300);
  const dur = parseFloat(getComputedStyle($('#heroGrid .hero-main img')).animationDuration);
  ck(dur >= 15 && dur <= 20, 'Ken Burns debe durar entre 15 y 20 s: ' + dur);

  // 2. Entrada escalonada: antetítulo, subtítulo y botones, 100 ms entre subtítulo y botones
  const piezas = ['.hero-panel > .kicker', '.hero-panel > p', '.hero-panel > .hero-actions'].map(s => $(s));
  ck(piezas.every(p => p && p.hasAttribute('data-fx')), 'antetítulo, subtítulo y botones deben tener data-fx');
  const ret = piezas.map(p => parseInt(p && p.dataset.fxDelay, 10));
  ck(ret[0] < ret[1] && ret[2] - ret[1] === 100, 'retrasos en orden y a 100 ms: ' + ret.join(', '));
  FX.replay($('.view.active'));
  await w(60);
  const durante = piezas.map(p => getComputedStyle(p).getPropertyValue('--fxd').trim());
  ck(durante[1] === ret[1] + 'ms' && durante[2] === ret[2] + 'ms', 'al animar, cada pieza usa su retraso: ' + durante.join(' | '));
  await w(1600);
  ck(piezas.every(p => !p.classList.contains('fx-wait') && getComputedStyle(p).opacity === '1'), 'al terminar, la portada queda completa y visible');

  // 3. Visor de fotos: cerrado oculto, abre y cierra con fundido y escala de 250 ms
  const lb = $('#lightbox'), fig = $('.lb-figure');
  ck(getComputedStyle(lb).visibility === 'hidden' && getComputedStyle(lb).opacity === '0', 'cerrado, el visor está oculto');
  ck(/0\.25s/.test(getComputedStyle(lb).transitionDuration), 'fundido de 250 ms: ' + getComputedStyle(lb).transitionDuration);
  ck(/0\.25s/.test(getComputedStyle(fig).transitionDuration) && getComputedStyle(fig).transform !== 'none', 'la foto parte un poco más pequeña (escala 0.96)');
  location.hash = '#/galeria'; await w(700);
  $('.g-item').focus(); $('.g-item').click(); await w(400); // un clic real también enfoca la foto
  ck(lb.classList.contains('open') && getComputedStyle(lb).visibility === 'visible' && getComputedStyle(lb).opacity === '1', 'abierto, el visor se ve');
  ck(getComputedStyle(fig).transform === 'none', 'abierto, la foto queda a tamaño completo');
  ck(document.activeElement === $('#lbClose'), 'al abrir, el foco va al botón Cerrar');
  if (CSS.supports('backdrop-filter', 'blur(8px)')) ck(/blur\(8px\)/.test(getComputedStyle(lb).backdropFilter), 'fondo desenfocado (8px)');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await w(60);
  ck(!lb.classList.contains('open') && getComputedStyle(lb).visibility === 'visible', 'al cerrar, se desvanece en vez de desaparecer de golpe');
  await w(400);
  ck(getComputedStyle(lb).visibility === 'hidden', 'después del fundido, el visor queda oculto');
  ck(document.activeElement && document.activeElement.closest('.g-item'), 'al cerrar, el foco vuelve a la foto');

  // 4. Videos: pausados con el ahorro de datos
  const antes = Object.getOwnPropertyDescriptor(navigator, 'connection');
  Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true });
  ck(VID.pausaInicial() === true, 'con ahorro de datos, los videos empiezan pausados');
  Object.defineProperty(navigator, 'connection', { value: { saveData: false }, configurable: true });
  ck(VID.pausaInicial() === matchMedia('(prefers-reduced-motion: reduce)').matches, 'sin ahorro de datos, los videos se reproducen solos');
  if (antes) Object.defineProperty(navigator, 'connection', antes); else delete navigator.connection;

  location.hash = '#/home';
  return { ok: fallos.length === 0, fallos };
})();
