// Paleta 2: #003E8F #4F3B15 #8F5E01 #14243A #FFD482 #ADD0FF (+ blanco). Devuelve {ok, fallos}.
(async () => {
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const get = async f => (await fetch('/' + f + '?' + Date.now())).text();
  const index = await get('index.html');
  const doc = new DOMParser().parseFromString(index, 'text/html');
  const locales = [...doc.querySelectorAll('link[rel=stylesheet][href^="css/"], script[src^="js/"]')]
    .map(e => e.getAttribute('href') || e.getAttribute('src'));
  const html = index + (await Promise.all(locales.map(get))).join('\n');
  for (const old of ['#C8F0FC','#B7DBF4','#9AB8DC','#84A2CF','#6C82BB','#1E293B','200,240,252','108,130,187','30,41,59'])
    ck(!html.toUpperCase().includes(old.toUpperCase()), 'queda color viejo ' + old);
  const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim().toUpperCase();
  const esperado = {'--slate':'#003E8F','--ink':'#14243A','--earth':'#4F3B15','--amber':'#8F5E01','--gold':'#FFD482','--pastel':'#ADD0FF'};
  for (const [k, c] of Object.entries(esperado)) ck(v(k) === c, k + ' = ' + v(k) + ' (esperado ' + c + ')');
  const rgb = s => getComputedStyle(document.querySelector(s));
  ck(rgb('body').color === 'rgb(20, 36, 58)', 'texto principal #14243A');
  ck(rgb('.site-footer').backgroundColor === 'rgb(0, 62, 143)', 'pie en #003E8F');
  location.hash = '#/paquetes'; await new Promise(r => setTimeout(r, 400));
  const b = document.querySelector('.pkg.tier-2 .badge');
  ck(b && getComputedStyle(b).backgroundColor === 'rgb(255, 212, 130)', 'insignia "más popular" en dorado');
  return { ok: fallos.length === 0, fallos };
})()
