/* =========================================================
   CALENDARIO DE DISPONIBILIDAD
   ========================================================= */
const CAL = (() => {
  const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  const LIMITE = 18;
  const WA = 'https://wa.me/50378459210';
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const today = todaySV;
  const partes = iso => iso.split('-').map(Number);
  const valida = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso || '');

  let reservadas = new Set(), vista = null, ready = Promise.resolve(), turno = 0;
  const avisos = [];

  function load(){
    const estado = $('calStatus'), mio = ++turno;
    reservadas = new Set();
    if (estado){ estado.className = 'cal-status'; estado.textContent = 'Cargando disponibilidad…'; }
    render();
    const url = CONTACT.endpoint ? CONTACT.endpoint + (CONTACT.endpoint.includes('?') ? '&' : '?') + 'accion=fechas' : '';
    ready = (url ? fetch(url).then(r => r.json()) : Promise.reject())
      .then(res => {
        if (!res || !res.ok || !Array.isArray(res.fechas)) throw new Error('respuesta');
        if (mio !== turno) return;
        reservadas = new Set(res.fechas.filter(valida));
        if (estado) estado.textContent = '';
      })
      .catch(() => {
        if (mio !== turno || !estado) return;
        estado.className = 'cal-status is-error';
        estado.innerHTML = `No pudimos cargar la disponibilidad. Consulta tu fecha por <a href="${WA}" target="_blank" rel="noopener">WhatsApp</a>.`;
      })
      .then(() => { if (mio === turno){ render(); avisos.forEach(fn => fn()); } });
    return ready;
  }

  function show(iso){
    const [ta, tm] = partes(today());
    let [a, m] = valida(iso) ? partes(iso) : [ta, tm];
    const k0 = ta * 12 + tm, k = Math.min(Math.max(a * 12 + m, k0), k0 + LIMITE);
    vista = [Math.floor((k - 1) / 12), ((k - 1) % 12) + 1];
    render();
  }
  function step(n){ const [a, m] = vista; show(`${a + Math.floor((m - 1 + n) / 12)}-${pad(((m - 1 + n) % 12 + 12) % 12 + 1)}-01`); }

  function render(){
    const grid = $('calGrid');
    if (!grid || !vista) return;
    const hoy = today(), [ta, tm] = partes(hoy), [a, m] = vista;
    const k0 = ta * 12 + tm, k = a * 12 + m;
    const total = new Date(Date.UTC(a, m, 0)).getUTCDate();
    const inicio = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7;
    const elegida = $('fDate') ? $('fDate').value : '';
    $('calMonth').textContent = `${MESES[m - 1]} ${a}`;
    $('calPrev').disabled = k <= k0;
    $('calNext').disabled = k >= k0 + LIMITE;
    let html = '<span class="cal-blank"></span>'.repeat(inicio);
    for (let d = 1; d <= total; d++){
      const iso = `${a}-${pad(m)}-${pad(d)}`, pasada = iso <= hoy, ocupada = reservadas.has(iso), sel = iso === elegida;
      const cls = ['cal-day', pasada && 'is-past', ocupada && 'is-booked', sel && 'is-selected', iso === hoy && 'is-today'].filter(Boolean).join(' ');
      const estado = ocupada ? 'reservada' : pasada ? 'no disponible' : 'disponible';
      const etiqueta = `${DIAS[new Date(Date.UTC(a, m - 1, d)).getUTCDay()]} ${d} de ${MESES[m - 1]}, ${estado}`;
      html += `<button type="button" class="${cls}" data-date="${iso}" aria-label="${etiqueta}" aria-pressed="${sel}"${pasada || ocupada ? ' disabled' : ''}>${d}</button>`;
    }
    grid.innerHTML = html;
  }

  function init(){
    if (!$('calCard')) return;
    show(today());
    $('calPrev').addEventListener('click', () => step(-1));
    $('calNext').addEventListener('click', () => step(1));
    $('calGrid').addEventListener('click', e => {
      const b = e.target.closest('.cal-day');
      if (!b || b.disabled) return;
      const f = $('fDate');
      f.value = b.dataset.date;
      f.dispatchEvent(new Event('input', { bubbles: true }));
      f.dispatchEvent(new Event('change', { bubbles: true }));
      render();
      const nuevo = $('calGrid').querySelector(`[data-date="${f.value}"]`);
      if (nuevo) nuevo.focus();
    });
    $('contactForm').addEventListener('reset', () => setTimeout(() => show(today())));
    ['input', 'change'].forEach(t => $('fDate').addEventListener(t, () => valida($('fDate').value) ? show($('fDate').value) : render()));
    load();
  }

  return {
    init, load, show, today,
    get ready(){ return ready; },
    isBooked: iso => reservadas.has(iso),
    onChange: fn => avisos.push(fn)
  };
})();
