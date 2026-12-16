/* =========================================================
   ASISTENTE GUIADO (botón flotante)
   Sin servidor ni IA: busca por palabras clave en ASIS_DATOS.
   ========================================================= */
const ASIS = (() => {
  const D = ASIS_DATOS;
  const norm = s => ' ' + String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ]+/g, ' ').trim() + ' ';
  const idioma = () => (typeof I18N !== 'undefined' && I18N.lang() === 'en') ? 'en' : 'es';
  const GENTE = /(\d{1,4})\s*(invitados?|personas?|gente|guests?|people|pax|adultos?)\b|\bpara\s+(\d{1,4})\b(?!\s*(de|del|am|pm|h|horas?)\b)/;

  function responder(texto, lang){
    const l = lang === 'en' ? 'en' : 'es', q = norm(texto);
    const m = q.match(GENTE);
    if (m){
      const n = Number(m[1] || m[3]);
      if (n > 0) return { id: 'invitados', texto: D.invitados(n, l), accion: D.accionInvitados[l] };
    }
    let mejor = null, max = 0;
    D.temas.forEach(t => {
      let p = 0;
      [...t.claves.es, ...t.claves.en].forEach(c => { if (q.includes(' ' + c + ' ')) p += c.split(' ').length; });
      if (p > max){ max = p; mejor = t; }
    });
    if (!mejor) return Object.assign({ id: 'nada' }, D.nada[l](String(texto || '').trim()));
    const r = { id: mejor.id, texto: mejor[l]() };
    if (mejor.accion) r.accion = mejor.accion[l];
    return r;
  }

  let fab, panel, log, input, chips, waLink, titulo, cerrarBtn, enviarBtn;

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  function mensaje(quien, texto, accion){
    const u = D.ui[idioma()];
    const m = el('div', 'asis-msg asis-' + quien);
    m.appendChild(el('span', 'sr-only', (quien === 'yo' ? u.tu : u.bot) + ': '));
    texto.split('\n').forEach((linea, i) => { if (i) m.appendChild(document.createElement('br')); m.appendChild(document.createTextNode(linea)); });
    if (accion){
      const a = el('a', 'asis-accion', accion.texto);
      a.href = accion.href;
      if (/^https?:/.test(accion.href)){ a.target = '_blank'; a.rel = 'noopener'; }
      else a.addEventListener('click', () => cerrar(false));
      m.appendChild(a);
    }
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }

  function preguntar(texto){
    const t = String(texto || '').trim().slice(0, 300);
    if (!t) return;
    panel.classList.add('asis-usado');
    mensaje('yo', t);
    const r = responder(t, idioma());
    mensaje('bot', r.texto, r.accion);
  }

  function pintar(){
    const u = D.ui[idioma()];
    titulo.textContent = u.titulo;
    cerrarBtn.setAttribute('aria-label', u.cerrar);
    panel.setAttribute('aria-label', u.titulo);
    input.placeholder = u.placeholder;
    input.setAttribute('aria-label', u.placeholder);
    enviarBtn.setAttribute('aria-label', u.enviar);
    waLink.lastChild.textContent = u.wa;
    waLink.href = ASIS_WA + '?text=' + encodeURIComponent(u.waTexto);
    fab.setAttribute('aria-label', u.abrir);
    panel.classList.remove('asis-usado');
    log.textContent = '';
    mensaje('bot', u.saludo);
    chips.textContent = '';
    u.sugerencias.forEach(s => { const b = el('button', null, s); b.type = 'button'; b.addEventListener('click', () => preguntar(s)); chips.appendChild(b); });
  }

  function abrir(){
    if (!panel) return;
    panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    fab.classList.add('is-open');
    input.focus();
  }
  function cerrar(devolverFoco = true){
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    fab.classList.remove('is-open');
    if (devolverFoco) fab.focus();
  }

  function init(){
    fab = document.querySelector('.fab-wa');
    if (!fab || panel) return;
    panel = el('div', 'asis');
    panel.id = 'asis';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('data-i18n-skip', '');
    const head = el('div', 'asis-head');
    titulo = el('b');
    cerrarBtn = el('button', 'asis-x');
    cerrarBtn.type = 'button';
    cerrarBtn.innerHTML = '<svg aria-hidden="true"><use href="#i-x"/></svg>';
    cerrarBtn.addEventListener('click', () => cerrar());
    head.append(titulo, cerrarBtn);
    log = el('div', 'asis-log');
    log.id = 'asisLog';
    log.setAttribute('aria-live', 'polite');
    chips = el('div', 'asis-chips');
    const form = el('form', 'asis-form');
    form.id = 'asisForm';
    input = el('input');
    input.id = 'asisInput';
    input.type = 'text';
    input.maxLength = 300;
    input.autocomplete = 'off';
    enviarBtn = el('button');
    enviarBtn.type = 'submit';
    enviarBtn.innerHTML = '<svg aria-hidden="true"><use href="#i-right"/></svg>';
    form.append(input, enviarBtn);
    form.addEventListener('submit', e => { e.preventDefault(); preguntar(input.value); input.value = ''; input.focus(); });
    waLink = el('a', 'asis-wa');
    waLink.id = 'asisWa';
    waLink.target = '_blank';
    waLink.rel = 'noopener';
    waLink.innerHTML = '<svg aria-hidden="true"><use href="#i-wa"/></svg>';
    waLink.appendChild(el('span'));
    panel.append(head, log, chips, form, waLink);
    document.body.appendChild(panel);

    const icono = fab.querySelector('use');
    if (icono) icono.setAttribute('href', '#i-chat');
    fab.setAttribute('role', 'button');
    fab.setAttribute('aria-controls', 'asis');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('data-i18n-skip', '');
    fab.addEventListener('click', e => { e.preventDefault(); panel.hidden ? abrir() : cerrar(); });
    fab.addEventListener('keydown', e => { if (e.key === ' '){ e.preventDefault(); fab.click(); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) cerrar(); });
    pintar();
    new MutationObserver(pintar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  return { init, responder, abrir, cerrar };
})();
