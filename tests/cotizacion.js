// Cotización pendiente por invitados
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const fallos = [], ck = (c, m) => { if (!c) fallos.push(m); };
  const $ = s => document.querySelector(s);
  ck(typeof tarifa === 'function', 'falta la función tarifa(id, invitados)');
  if (fallos.length) return { ok: false, fallos };
  const original = window.fetch, ep = CONTACT.endpoint, guardado = localStorage.getItem('idioma');
  try {
    I18N.set('es');

    // Regla
    const casos = [
      ['esencial', 60, 'esencial', false, false], ['esencial', 61, 'esencial', true, false], ['esencial', 99, 'esencial', true, false],
      ['esencial', 100, 'celebracion', false, true], ['esencial', 120, 'celebracion', false, true], ['esencial', 121, 'celebracion', true, true],
      ['esencial', 161, 'todo', false, true], ['celebracion', 120, 'celebracion', false, false], ['celebracion', 121, 'celebracion', true, false],
      ['celebracion', 160, 'celebracion', true, false], ['celebracion', 161, 'todo', false, true], ['todo', 200, 'todo', false, false],
      ['celebracion', 40, 'celebracion', false, false]
    ];
    casos.forEach(([id, g, p, pend, cambio]) => {
      const t = tarifa(id, g);
      ck(t && !t.excede && t.p.id === p && t.pendiente === pend && t.cambio === cambio,
        `tarifa(${id}, ${g}) → ${p}${pend ? ' pendiente' : ''}${cambio ? ' (cambio)' : ''}; salió ${JSON.stringify(t && { p: t.p && t.p.id, pendiente: t.pendiente, cambio: t.cambio, excede: t.excede })}`);
    });
    ck(tarifa('todo', 201).excede && tarifa('esencial', 201).excede, 'más de 200 invitados no se admite');

    // Cotización rápida
    location.hash = '#/home'; await w(150);
    const g = $('#qqGuests'), s = $('#qqPkg'), lines = () => $('#qqLines').textContent, warn = () => $('#qqWarn').style.display !== 'none' ? $('#qqWarn').textContent : '';
    const poner = async (pkg, n) => { g.value = String(n); g.dispatchEvent(new Event('input')); s.value = pkg; s.dispatchEvent(new Event('change')); await w(20); };
    await poner('esencial', 60);
    ck(s.value === 'esencial' && /\$350/.test(lines()) && !warn(), '60 en Esencial: precio normal sin aviso');
    await poner('esencial', 75);
    ck(s.value === 'esencial', '75 en Esencial: el paquete no cambia');
    ck(/Pendiente de cotización/.test(lines()) && !/\$/.test(lines()), '75 en Esencial: sin montos, «Pendiente de cotización»: ' + lines());
    ck(warn() === 'Con 75 invitados te enviaremos una cotización a la medida.', '75 en Esencial: nota de cotización a la medida: ' + warn());
    ck(!/\$/.test($('#qqFrom').textContent), '75 en Esencial: el precio grande no muestra monto');
    await poner('esencial', 100);
    ck(s.value === 'celebracion' && /\$650/.test(lines()), '100 en Esencial: cambia solo a Celebración con su precio');
    ck(warn() === 'Con 100 invitados te corresponde el Paquete Celebración.', '100 en Esencial: avisa el cambio: ' + warn());
    await poner('celebracion', 140);
    ck(s.value === 'celebracion' && /Pendiente de cotización/.test(lines()), '140 en Celebración: pendiente');
    await poner('celebracion', 161);
    ck(s.value === 'todo' && /\$1,150/.test(lines()), '161 en Celebración: cambia solo a Todo Incluido');
    await poner('todo', 201);
    ck(/200 invitados/.test(warn()), '201: avisa la capacidad máxima');
    await poner('esencial', 250);
    ck(!/\$/.test(lines()) && !/\$/.test($('#qqFrom').textContent), 'más de 200: no se muestra ningún precio: ' + lines());
    g.value = '100.5'; g.dispatchEvent(new Event('input'));
    const hashAntes = location.hash;
    $('#quickQuote').requestSubmit(); await w(30);
    ck(location.hash === hashAntes && /Indica entre 1 y 200/.test($('#toast').textContent), 'invitados con decimales no pasan a Contacto');
    await poner('celebracion', 100);

    // Formulario
    CONTACT.endpoint = 'https://script.google.com/macros/s/PRUEBA/exec';
    const llenar = async (pkg, n) => {
      $('#newRequest').click(); location.hash = '#/contacto'; await w(80);
      const set = (id, v) => { $('#' + id).value = v; };
      const f = new Date(); f.setDate(f.getDate() + 50);
      set('fName', 'María Hernández'); set('fEmail', 'maria@ejemplo.com'); set('fPhone', '+503 7000-1234');
      set('fDate', f.toISOString().slice(0, 10)); set('fPkg', pkg); $('#fPkg').dispatchEvent(new Event('change'));
      set('fGuests', String(n)); $('#fGuests').dispatchEvent(new Event('input'));
      set('fType', 'Boda'); set('fMsg', 'Queremos una boda en el jardín.'); $('#fTerms').checked = true;
      await w(20);
    };
    const enviar = async () => {
      let cuerpo = null;
      window.fetch = (u, o) => { if (o && o.method === 'POST') { cuerpo = new URLSearchParams(o.body); return Promise.resolve(new Response('{"ok":true}')); } return original(u, o); };
      $('#contactForm').requestSubmit(); await w(120);
      window.fetch = original;
      return cuerpo;
    };
    const dd = k => { const dt = [...document.querySelectorAll('#summaryList dt')].find(x => x.textContent === k); return dt && dt.nextElementSibling; };

    await llenar('esencial', 75);
    ck($('#fPkg').value === 'esencial', 'formulario: 75 en Esencial no cambia el paquete');
    ck(validateField('fGuests'), 'formulario: 75 en Esencial se puede enviar');
    ck($('#guestHint').textContent === 'Pendiente de cotización: el Paquete Esencial es para hasta 60 invitados; te enviaremos un precio a la medida para 75.', 'formulario: nota de pendiente: ' + $('#guestHint').textContent);
    const c1 = await enviar();
    ck(c1 && c1.get('paquete') === 'Paquete Esencial — Pendiente de cotización (75 invitados; precio base $350 USD)', 'al salón llega el paquete pendiente con precio base: ' + (c1 && c1.get('paquete')));
    ck(dd('Paquete') && dd('Paquete').textContent === 'Paquete Esencial · Pendiente de cotización', 'el cliente ve «Pendiente de cotización» sin precio: ' + (dd('Paquete') && dd('Paquete').textContent));
    ck(/pendiente de cotización/.test(decodeURIComponent($('#waConfirm').href)), 'el WhatsApp menciona pendiente de cotización');

    await llenar('esencial', 100);
    ck($('#fPkg').value === 'celebracion', 'formulario: 100 en Esencial cambia solo a Celebración');
    ck($('#guestHint').textContent === 'Con 100 invitados te corresponde el Paquete Celebración.', 'formulario: avisa el cambio: ' + $('#guestHint').textContent);
    const c2 = await enviar();
    ck(c2 && c2.get('paquete') === 'Paquete Celebración ($650 USD)', 'con precio normal se envía como antes: ' + (c2 && c2.get('paquete')));

    await llenar('celebracion', 150);
    location.hash = '#/contacto?paquete=esencial'; await w(120);
    ck($('#fPkg').value === 'todo' || $('#fPkg').value === 'celebracion', 'al preseleccionar Esencial con 150 invitados se aplica la regla');
    ck($('#toast').textContent === pkgById($('#fPkg').value).name + ' preseleccionado ✓', 'el aviso nombra el paquete que quedó: ' + $('#toast').textContent);

    await llenar('todo', 201);
    ck(!validateField('fGuests'), 'formulario: 201 invitados no se puede enviar');

    // Inglés
    I18N.set('en');
    location.hash = '#/home'; await w(100);
    await poner('esencial', 80);
    ck(/Quote pending/.test(lines()) && !/Pendiente/.test(lines()), 'en inglés la cotización rápida dice Quote pending: ' + lines());
    ck(warn() === 'With 80 guests we will send you a custom quote.', 'nota en inglés: ' + warn());
    await poner('esencial', 100);
    ck(warn() === 'With 100 guests, the Celebration Package is the right fit.', 'aviso de cambio en inglés: ' + warn());
    await llenar('esencial', 75);
    ck($('#guestHint').textContent === 'Quote pending: the Essential Package is for up to 60 guests; we will send you a custom price for 75.', 'nota del formulario en inglés: ' + $('#guestHint').textContent);
    const c3 = await enviar();
    ck(c3 && c1 && c3.get('paquete') === c1.get('paquete'), 'en inglés se envía lo mismo que en español');
    ck(dd('Package') && dd('Package').textContent === 'Essential Package · Quote pending', 'resumen en inglés: ' + (dd('Package') && dd('Package').textContent));
  } finally {
    window.fetch = original; CONTACT.endpoint = ep;
    I18N.set('es');
    if (guardado === null) localStorage.removeItem('idioma'); else localStorage.setItem('idioma', guardado);
    $('#newRequest').click(); location.hash = '#/home';
  }
  return { ok: fallos.length === 0, fallos };
})()
