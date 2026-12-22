// Preguntas frecuentes: al abrir una se cierra la anterior
window.__prueba = (async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  location.hash = '#/paquetes'; await w(400);
  const preguntas = [...document.querySelectorAll('.faq details')];
  const abiertas = () => preguntas.map((d, i) => d.open ? i : -1).filter(i => i >= 0).join();
  const tocar = async i => { preguntas[i].querySelector('summary').click(); await w(60); };
  ck(preguntas.length >= 4 && abiertas() === '', 'al entrar están todas cerradas');
  for (let i = 0; i < preguntas.length; i++) {
    await tocar(i);
    ck(abiertas() === String(i), `al abrir la ${i + 1} solo queda esa abierta (abiertas: ${abiertas()})`);
  }
  await tocar(0);
  ck(abiertas() === '0', 'también al regresar a una anterior');
  await tocar(0);
  ck(abiertas() === '', 'tocar la abierta la cierra');
  location.hash = '#/home';
  return { ok: fallos.length === 0, fallos };
})();
