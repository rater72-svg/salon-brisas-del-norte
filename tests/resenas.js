// Inicio: «Lo que dicen nuestros invitados», fotos que se abren
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $$ = s => [...document.querySelectorAll(s)];
  const raiz = document.documentElement;
  try {
    I18N.set('es');
    location.hash = '#/home'; await w(300);
    raiz.style.scrollBehavior = 'auto';
    const paneles = $$('#revFotos .rev-panel'), boton = p => p.querySelector('button'), cita = p => p.querySelector('blockquote');
    const abiertos = () => paneles.map((p, i) => p.classList.contains('on') ? i : -1).filter(i => i >= 0).join();
    document.getElementById('revFotos').scrollIntoView({ block: 'center' }); await w(1500);
    ck(paneles.length === 3 && abiertos() === '0', 'empieza con el primer testimonio abierto: ' + abiertos());
    for (const i of [1, 2, 0]) {
      boton(paneles[i]).click(); await w(1100);
      ck(abiertos() === String(i), 'al tocar una foto solo queda esa abierta: ' + abiertos());
      const lado = innerWidth > 640 ? 'offsetWidth' : 'offsetHeight';
      ck(paneles.every((p, k) => k === i || p[lado] < paneles[i][lado] / 2), 'la foto abierta es la más grande');
      paneles.forEach((p, k) => {
        ck(cita(p).inert === (k !== i) && getComputedStyle(cita(p)).opacity === (k === i ? '1' : '0'), 'solo se lee el testimonio abierto');
        ck(boton(p).getAttribute('aria-expanded') === String(k === i), 'el botón anuncia si está abierto');
      });
      const a = paneles[i].getBoundingClientRect(), c = cita(paneles[i]).getBoundingClientRect();
      ck(c.top >= a.top + 12 && c.bottom <= a.bottom && c.right <= a.right, 'el testimonio cabe en su foto');
    }
    if (matchMedia('(hover:hover)').matches) {
      paneles[2].dispatchEvent(new MouseEvent('mouseenter')); await w(60);
      ck(abiertos() === '2', 'pasar el cursor abre la foto');
    }
    ck(paneles.every(p => p.querySelector('img').naturalWidth > 0), 'las fotos cargan');
    ck(raiz.scrollWidth <= innerWidth, 'nada se sale de la pantalla');
    I18N.set('en'); await w(60);
    ck(paneles.map(p => boton(p).textContent.trim()).join('|') === 'Wedding|Quinceañera|Corporate event', 'los rótulos salen en inglés: ' + paneles.map(p => boton(p).textContent.trim()).join('|'));
  } finally { I18N.set('es'); raiz.style.scrollBehavior = ''; }
  return { ok: fallos.length === 0, fallos };
})();
