/* =========================================================
   CONTACTO
   ========================================================= */
const form = document.getElementById('contactForm');
const F = id => document.getElementById(id);

function tomorrowISO(){ const [a, m, d] = todaySV().split('-').map(Number); return new Date(Date.UTC(a, m - 1, d + 1)).toISOString().slice(0,10); }

function initContact(){
  const sel = F('fPkg');
  sel.innerHTML = '<option value="">Selecciona un paquete…</option>' +
    PACKAGES.map(p => `<option value="${p.id}">${p.name} — ${money(p.price)} USD (hasta ${p.guests} invitados, ${p.hours} h)</option>`).join('');
  /* Selector de paquete */
  F('pkgPicker').innerHTML = PACKAGES.map(p => `
    <label class="pkg-option"><input type="radio" name="pkgVisual" value="${p.id}" tabindex="-1">
      <span><b>${p.name.replace('Paquete ','')}</b><small>${money(p.price)} · ${p.guests} inv. · ${p.hours} h</small></span></label>`).join('');
  F('pkgPicker').addEventListener('change', e => { sel.value = e.target.value; syncPkg(true); validateField('fPkg'); });
  sel.addEventListener('change', () => syncPkg(true));
  F('fDate').min = tomorrowISO();
  /* Un clic en cualquier parte del campo abre el selector de fechas, no solo el ícono.
     Se puede seguir escribiendo la fecha con el teclado y usar el calendario de disponibilidad. */
  F('fDate').addEventListener('click', e => {
    const f = e.currentTarget;
    if (typeof f.showPicker === 'function') { try { f.showPicker(); } catch (err) { /* ya abierto o sin permiso: se queda como estaba */ } }
  });
  F('fMsg').addEventListener('input', () => F('msgCount').textContent = F('fMsg').value.length);
  F('fGuests').addEventListener('input', () => syncPkg());

  /* Validación: cada campo anuncia su mensaje de error */
  form.querySelectorAll('.field').forEach((f, i) => {
    const el = f.querySelector('input:not([type=radio]), select, textarea'), msg = f.querySelector('.error-msg');
    if (!el || !msg) return;
    msg.id = msg.id || 'err-' + (el.id || i);
    el.setAttribute('aria-describedby', [el.getAttribute('aria-describedby'), msg.id].filter(Boolean).join(' '));
  });
  ['fName','fEmail','fPhone','fDate','fGuests','fPkg','fType','fMsg'].forEach(id => {
    F(id).addEventListener('blur', () => validateField(id));
    F(id).addEventListener('input', () => { if (F(id).closest('.field').classList.contains('invalid')) validateField(id); });
  });
  F('fTerms').addEventListener('change', () => validateField('fTerms'));

  initPasos();
  CAL.onChange(() => { if (F('fDate').value && CAL.isBooked(F('fDate').value)) validateField('fDate'); });
  form.addEventListener('submit', onSubmit);
  F('newRequest').addEventListener('click', () => {
    form.reset(); syncPkg(); F('msgCount').textContent = '0';
    F('success').classList.remove('show'); form.style.display = ''; F('sendError').hidden = true;
    location.hash = '#/contacto';
  });
}

/* Formulario por pasos: cada campo dice su paso con data-paso (0 a 2) */
let paso = 0;
const camposPaso = i => [...form.querySelectorAll(`[data-paso="${i}"]`)].map(c => c.querySelector('input:not([type=radio]), select, textarea').id);
const pasoDe = id => +F(id).closest('[data-paso]').dataset.paso;
function irPaso(i, enfocar){
  paso = i;
  form.querySelectorAll('[data-paso]').forEach(c => { c.hidden = +c.dataset.paso !== i; });
  [...F('pasos').children].forEach((li, k) => {
    li.classList.toggle('hecho', k < i);
    k === i ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current');
  });
  const ultimo = i === F('pasos').children.length - 1;
  F('pasoAtras').hidden = i === 0; F('pasoSig').hidden = ultimo; F('formActions').hidden = !ultimo;
  if (enfocar) F(camposPaso(i)[0]).focus({ preventScroll: true });
}
function avanzarPaso(){
  const malos = camposPaso(paso).filter(id => !validateField(id));
  malos.length ? F(malos[0]).focus() : irPaso(paso + 1, true);
}
function initPasos(){
  F('pasoSig').addEventListener('click', avanzarPaso);
  F('pasoAtras').addEventListener('click', () => irPaso(paso - 1, true));
  /* Enter avanza al paso siguiente; en el último, envía */
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('input') && !F('pasoSig').hidden){ e.preventDefault(); avanzarPaso(); }
  });
  form.addEventListener('reset', () => irPaso(0));
  /* Al tocar un día del calendario se vuelve al paso de la fecha */
  F('calGrid').addEventListener('click', e => { if (paso && e.target.closest('.cal-day:not([disabled])')) irPaso(0); });
}
let subioForm = false;
function syncPkg(manual){
  const sel = F('fPkg'), g = +F('fGuests').value, t = tarifa(sel.value, g);
  if (manual === true) subioForm = false;
  if (t.cambio){ sel.value = t.p.id; subioForm = true; }
  const v = sel.value, p = pkgById(v), menor = p && PACKAGES[PACKAGES.indexOf(p) - 1];
  if (!menor || g <= menor.cotizarHasta) subioForm = false;
  document.querySelectorAll('input[name="pkgVisual"]').forEach(r => r.checked = r.value === v);
  const notas = [];
  if (p && !t.excede){
    if (subioForm) notas.push(`Con ${g} invitados te corresponde el ${p.name}.`);
    if (g > p.guests) notas.push(`Pendiente de cotización: el ${p.name} es para hasta ${p.guests} invitados; te enviaremos un precio a la medida para ${g}.`);
    if (!notas.length) notas.push(`Capacidad del ${p.name}: hasta ${p.guests} invitados.`);
  }
  F('guestHint').innerHTML = notas.map(n => `<span>${n}</span>`).join(' ');
  if (F('fGuests').closest('.field').classList.contains('invalid')) validateField('fGuests');
}
function applyContactParams(params){
  if (F('success').classList.contains('show')) return;
  const p = params.get('paquete');
  if (p && pkgById(p)) { F('fPkg').value = p; }
  if (params.get('invitados')) F('fGuests').value = params.get('invitados');
  if (params.get('fecha')){ F('fDate').value = params.get('fecha'); if (CAL.isBooked(F('fDate').value)) validateField('fDate'); }
  if (params.get('evento')) F('fType').value = params.get('evento');
  syncPkg();
  if (p && pkgById(p)) toast(`${pkgById(F('fPkg').value).name} preseleccionado ✓`);
}

const RULES = {
  fName:  v => v.trim().split(/\s+/).filter(w => w.length > 1).length >= 2,
  fEmail: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  fPhone: v => v.replace(/\D/g,'').length >= 8 && /^[+\d\s()-]+$/.test(v.trim()),
  fDate:  v => !!v && v >= tomorrowISO(),
  fGuests:v => { const n = +v; return Number.isInteger(n) && n >= 1 && n <= 200; },
  fPkg:   v => !!pkgById(v),
  fType:  v => [...F('fType').options].some(o => o.value && o.value === v),
  fMsg:   v => v.trim().length >= 10,
  fTerms: () => F('fTerms').checked
};
function validateField(id){
  const el = F(id), field = el.closest('.field'), v = el.value;
  let ok = RULES[id](v);
  if (id === 'fDate'){
    F('eDate').textContent = 'Elige una fecha a partir de mañana.';
    if (ok && CAL.isBooked(v)){ ok = false; F('eDate').textContent = 'Esa fecha ya está reservada. Elige otra en el calendario.'; }
  }
  field.classList.toggle('invalid', !ok);
  el.setAttribute('aria-invalid', String(!ok));
  return ok;
}
async function onSubmit(e){
  e.preventDefault();
  if (form.dataset.sending) return;
  syncPkg();
  const ids = Object.keys(RULES);
  const results = ids.map(validateField);
  const firstBad = ids.filter((id, i) => !results[i]).sort((a, b) => pasoDe(a) - pasoDe(b))[0];
  if (firstBad){ irPaso(pasoDe(firstBad)); F(firstBad).focus(); toast('Revisa los campos marcados.'); return; }

  const p = pkgById(F('fPkg').value);
  const fecha = new Date(F('fDate').value + 'T12:00:00').toLocaleDateString('es-SV', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
  const folio = 'BN-' + Date.now().toString().slice(-6);
  const pendiente = +F('fGuests').value > p.guests;
  const data = [
    ['Nombre', F('fName').value.trim()], ['Correo', F('fEmail').value.trim()], ['Teléfono', F('fPhone').value.trim()],
    ['Fecha', fecha], ['Evento', F('fType').value], ['Paquete', pendiente ? `${p.name} — Pendiente de cotización (${F('fGuests').value} invitados; precio base ${money(p.price)} USD)` : `${p.name} (${money(p.price)} USD)`],
    ['Invitados', F('fGuests').value], ['Mensaje', F('fMsg').value.trim()]
  ];
  const waText = `Hola, soy ${data[0][1]}. Quiero cotizar: ${p.name}${pendiente ? ' (pendiente de cotización)' : ''}, ${F('fGuests').value} invitados, ${data[4][1]}, fecha ${fecha}. ${data[7][1]}`;
  F('waFallback').href = 'https://wa.me/50378459210?text=' + encodeURIComponent(waText);
  F('sendError').hidden = true;

  if (form.elements.website.value) return showSuccess(data, folio, p, fecha);

  const body = new URLSearchParams({
    nombre: data[0][1], correo: data[1][1], telefono: data[2][1], fecha, evento: data[4][1],
    paquete: data[5][1], invitados: data[6][1], mensaje: data[7][1], folio, website: ''
  });
  setSending(true);
  const res = await sendRequest(body);
  setSending(false);
  if (!res){ F('sendError').hidden = false; F('sendError').scrollIntoView({ behavior:'smooth', block:'nearest' }); return; }
  showSuccess(data, res.folio || folio, p, fecha);
}
async function sendRequest(body){
  if (!CONTACT.endpoint) return false;
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 20000);
  try {
    const r = await fetch(CONTACT.endpoint, { method:'POST', body, signal: ctrl.signal });
    const res = await r.json();
    return res && res.ok ? res : false;
  } catch (err) { return false; }
  finally { clearTimeout(t); }
}
function setSending(on){
  const b = form.querySelector('[type=submit]');
  b.disabled = on; b.querySelector('.btn-text').textContent = on ? 'Enviando…' : 'Enviar solicitud';
  if (on) form.dataset.sending = '1'; else delete form.dataset.sending;
}
function showSuccess(data, folio, p, fecha){
  const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const propio = ['Nombre', 'Correo', 'Teléfono', 'Mensaje'], pendiente = +F('fGuests').value > p.guests;
  const vista = ([k, v]) => k === 'Paquete' && pendiente ? [k, `${p.name} · Pendiente de cotización`] : [k, v];
  F('summaryList').innerHTML = data.map(vista).map(([k, v]) => `<dt>${k}</dt><dd${propio.includes(k) ? ' data-i18n-skip' : ''}>${esc(v)}</dd>`).join('');
  F('folio').textContent = folio;
  const waText = `Hola, soy ${data[0][1]}. Envié la solicitud ${folio}: ${p.name}${pendiente ? ' (pendiente de cotización)' : ''}, ${F('fGuests').value} invitados, fecha ${fecha}.`;
  F('waConfirm').href = 'https://wa.me/50378459210?text=' + encodeURIComponent(waText);

  form.style.display = 'none';
  F('success').classList.add('show');
  F('success').focus();
  F('success').scrollIntoView({ behavior:'smooth', block:'start' });
}

/* Abierto ahora */
function openStatus(){
  const now = new Date(Date.now() + (new Date().getTimezoneOffset() - 360) * 60000);
  const d = now.getDay(), h = now.getHours();
  F('openBadge').textContent = (d >= 1 && d <= 6 && h >= 8 && h < 18) ? 'Abierto ahora' : 'Cerrado ahora';
}

/* Toast */
let toastT;
function toast(msg){ const t = F('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
