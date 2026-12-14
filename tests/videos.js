// Videos de Inicio y Quiénes somos: archivos, reproducción al verse, pausa, botón y efecto de scroll. Devuelve {ok, fallos}.
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const ir = y => window.scrollTo({ top: y, behavior: 'instant' });
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const go = async h => { location.hash = h; await w(400); };
  const centrar = async el => { el.scrollIntoView({ block: 'center', behavior: 'instant' }); await w(1200); };
  const avanza = async v => { const t = v.currentTime; await w(700); return v.currentTime !== t; };

  const casos = [['home', '.reel'], ['quienes-somos', '.about-film']];
  for (const [ruta, sel] of casos) {
    await go('#/' + ruta);
    const box = document.querySelector(`.view[data-view="${ruta}"] ${sel}`);
    ck(box, `${ruta}: falta el bloque ${sel}`); if (!box) continue;
    const v = box.querySelector('video'), btn = box.querySelector('.vid-toggle');
    ck(v, `${ruta}: falta <video>`); if (!v) continue;
    ck(v.muted && v.loop && v.playsInline, `${ruta}: el video debe ser muted, loop y playsinline`);
    ck(!v.hasAttribute('autoplay'), `${ruta}: no debe usar autoplay (se reproduce solo al verse)`);
    const src = v.currentSrc || v.querySelector('source')?.src;
    const rv = await fetch(src, { method: 'HEAD' });
    ck(rv.ok && (rv.headers.get('content-type') || '').startsWith('video/'), `${ruta}: no carga ${src}`);
    const img = new Image(); img.src = v.poster;
    ck(await img.decode().then(() => img.naturalWidth > 0, () => false), `${ruta}: no carga la portada ${v.poster}`);
    ck(v.getAttribute('aria-label'), `${ruta}: el video necesita aria-label`);
    ck(btn, `${ruta}: falta el botón de pausa`);

    // Fuera de pantalla: pausado
    ir(0); await w(700);
    if (ruta === 'home') ck(v.paused, 'home: el video debe estar pausado fuera de pantalla');

    // En pantalla: se reproduce
    await centrar(box);
    ck(!v.paused && await avanza(v), `${ruta}: el video no se reproduce al verse`);
    ck(box.classList.contains('in'), `${ruta}: el bloque no recibió la animación de entrada`);

    // Botón de pausa
    if (btn) {
      btn.click(); await w(250);
      ck(v.paused, `${ruta}: el botón no pausa`);
      ck(btn.getAttribute('aria-pressed') === 'true' && /reproducir/i.test(btn.getAttribute('aria-label')), `${ruta}: el botón no actualiza su estado accesible`);
      // Pausa manual se respeta al volver a verse
      ir(0); await w(500); await centrar(box);
      ck(v.paused, `${ruta}: una pausa manual no debe anularse al hacer scroll`);
      btn.click(); await w(400);
      ck(!v.paused, `${ruta}: el botón no vuelve a reproducir`);
    }
  }

  // Efecto de Inicio: la ventana se expande con el scroll
  await go('#/home');
  const reel = document.querySelector('.reel');
  if (reel) {
    const p = () => parseFloat(getComputedStyle(reel).getPropertyValue('--p')) || 0;
    const top = reel.getBoundingClientRect().top + scrollY;
    ir(top - innerHeight * 0.95); await w(500); const p0 = p();
    await centrar(reel); const p1 = p();
    ck(p0 < 0.35, `home: al entrar el video debe verse como tarjeta (--p=${p0.toFixed(2)})`);
    ck(p1 > 0.75, `home: centrado debe expandirse (--p=${p1.toFixed(2)})`);
    const v = reel.querySelector('video');
    await go('#/quienes-somos'); await w(300);
    ck(v.paused, 'home: el video debe pausarse al cambiar de página');
  }
  ck(document.documentElement.scrollWidth <= innerWidth + 1, 'hay desbordamiento horizontal');
  await go('#/home'); ir(0);
  return { ok: fallos.length === 0, fallos };
})()
