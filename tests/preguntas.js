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

  // Transición: a medio camino una se pliega mientras la otra se despliega
  await w(600); // espera a que termine de cerrarse la última
  const alto = i => preguntas[i].offsetHeight, cerrada = alto(0);
  await tocar(0); await w(600);
  const abierta = alto(0), cerrada1 = alto(1);
  ck(abierta > cerrada + 20, `abierta ocupa más que cerrada (${cerrada} → ${abierta})`);
  preguntas[1].querySelector('summary').click();
  let cierra = false, abre = false, saltos = 0, previo = abierta;
  for (const t0 = performance.now(); performance.now() - t0 < 600;) {
    await new Promise(requestAnimationFrame);
    const a = alto(0), b = alto(1);
    if (a > cerrada + 2 && a < abierta - 2) cierra = true;
    if (b > cerrada1 + 2) abre = true;
    if (a > previo + 1) saltos++;
    previo = a;
  }
  ck(cierra, 'la anterior se pliega poco a poco');
  ck(abre && !saltos, 'la nueva se despliega y el cierre no da saltos: ' + saltos);
  ck(alto(0) === cerrada, `al terminar no queda hueco (${alto(0)} frente a ${cerrada})`);
  await tocar(1);
  location.hash = '#/home';
  return { ok: fallos.length === 0, fallos };
})();
