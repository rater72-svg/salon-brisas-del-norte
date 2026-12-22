// Ningún texto queda pegado al borde de la pantalla y los bloques comparten el mismo margen.
// Conviene correrla en varios anchos: 390, 768, 1024 y 1440.
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const minimo = innerWidth > 600 ? 24 : 18;
  for (const v of ['home', 'quienes-somos', 'paquetes', 'galeria', 'contacto', 'politicas', 'privacidad']) {
    location.hash = '#/' + v; await w(350);
    const vista = document.querySelector('.view.active');
    const textos = document.createTreeWalker(vista, NodeFilter.SHOW_TEXT);
    while (textos.nextNode()) {
      const t = textos.currentNode, e = t.parentElement;
      if (!t.data.trim() || e.closest('.sr-only,[inert],[hidden],.hp,.polaroid') || getComputedStyle(e).visibility === 'hidden') continue;
      const r = document.createRange(); r.selectNodeContents(t);
      const q = r.getBoundingClientRect();
      if (!q.width || q.right < 0 || q.left > innerWidth) continue; // oculto o fuera de un carrusel
      ck(q.left >= minimo - 1, `${v}: «${t.data.trim().slice(0, 30)}» a ${Math.round(q.left)} px del borde`);
    }
    // Dentro de cada página, los bloques .container empiezan a la misma altura (los legales son más angostos)
    const inicio = c => Math.round(c.getBoundingClientRect().left + parseFloat(getComputedStyle(c).paddingLeft));
    const lados = [...vista.querySelectorAll('.container:not(.legal)')].filter(c => c.offsetWidth).map(inicio);
    ck(new Set(lados).size <= 1, `${v}: los bloques no están alineados: ${[...new Set(lados)].join(', ')} px`);
  }
  location.hash = '#/home';
  return { ok: fallos.length === 0, fallos };
})();
