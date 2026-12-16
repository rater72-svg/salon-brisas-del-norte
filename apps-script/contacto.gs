/* =========================================================
   FORMULARIO DE CONTACTO
   ========================================================= */
/* El correo que recibe las solicitudes se guarda en Configuración del proyecto →
   Propiedades del script, con el nombre DESTINO (así no queda escrito en el código). */
const destino = () => PropertiesService.getScriptProperties().getProperty('DESTINO') || '';
const REMITENTE = 'Sitio web · Salón Brisas del Norte';
const MAX_POR_HORA = 5;           // por correo
const MAX_TOTAL_POR_HORA = 15;    // de todos los visitantes juntos
const MAX_TOTAL_POR_DIA = 60;     // protege la cuota diaria de correos de Google
const NOMBRE_HOJA = 'Solicitudes · Salón Brisas del Norte';
const ESTADOS = ['Nueva', 'Contactado', 'Reservado', 'Descartado'];
const PESTANA_FECHAS = 'Fechas reservadas';
const ZONA = 'America/El_Salvador';

const CAMPOS = [
  ['nombre', 'Nombre'], ['correo', 'Correo'], ['telefono', 'Teléfono'], ['fecha', 'Fecha del evento'],
  ['evento', 'Tipo de evento'], ['paquete', 'Paquete'], ['invitados', 'Invitados'], ['mensaje', 'Mensaje']
];
const ENCABEZADOS = ['Recibida', 'Folio'].concat(CAMPOS.map(c => c[1]), ['Estado']);
const LARGO = { nombre: 100, correo: 254, telefono: 30, fecha: 60, evento: 40, paquete: 160, invitados: 3, mensaje: 1500 };
const EVENTOS = ['Boda', 'Quince años', 'Evento corporativo', 'Graduación', 'Reunión familiar', 'Otro'];
const PAQUETES = ['Paquete Esencial', 'Paquete Celebración', 'Paquete Todo Incluido'];
const VALIDO = {
  nombre: s => s.split(/\s+/).filter(w => w.length > 1).length >= 2,
  correo: s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s),
  telefono: s => s.replace(/\D/g, '').length >= 8 && /^[+\d\s()-]+$/.test(s),
  evento: s => EVENTOS.indexOf(s) >= 0,
  paquete: s => PAQUETES.some(n => s === n || s.indexOf(n + ' (') === 0 || s.indexOf(n + ' — ') === 0),
  invitados: s => /^\d{1,3}$/.test(s) && +s >= 1 && +s <= 200,
  mensaje: s => s.length >= 10
};

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return respuesta({ ok: true });

  const v = k => String(p[k] || '').trim();
  const faltan = CAMPOS.map(([k]) => k).filter(k => !v(k));
  if (faltan.length) return respuesta({ ok: false, error: 'Faltan campos: ' + faltan.join(', ') });
  const largos = CAMPOS.map(([k]) => k).filter(k => v(k).length > LARGO[k]);
  if (largos.length) return respuesta({ ok: false, error: 'Texto demasiado largo: ' + largos.join(', ') });
  const invalidos = Object.keys(VALIDO).filter(k => !VALIDO[k](v(k)));
  if (invalidos.length) return respuesta({ ok: false, error: 'Revisa: ' + invalidos.join(', ') });

  const cache = CacheService.getScriptCache();
  const clave = 'envios:' + huella(v('correo').toLowerCase());
  const hora = 'envios-total:' + Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd-HH');
  const dia = 'envios-dia:' + Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd');
  const envios = Number(cache.get(clave) || 0), totalHora = Number(cache.get(hora) || 0), totalDia = Number(cache.get(dia) || 0);
  if (envios >= MAX_POR_HORA || totalHora >= MAX_TOTAL_POR_HORA || totalDia >= MAX_TOTAL_POR_DIA)
    return respuesta({ ok: false, error: 'Demasiados envíos, intenta más tarde' });

  // El folio lo genera siempre el servidor: nunca se usa el que manda el navegador.
  let folio = 'BN-' + String(Date.now()).slice(-6);

  let guardada = false, hojaUrl = '';
  try { const r = guardarFila(v, folio); hojaUrl = r.url; folio = r.folio; guardada = true; } catch (err) { console.error('Hoja: ' + err); }

  let enviado = false;
  try { enviarCorreo(v, folio, hojaUrl); enviado = true; } catch (err) { console.error('Correo: ' + err); }

  if (!guardada && !enviado) return respuesta({ ok: false, error: 'No se pudo registrar la solicitud' });
  cache.put(clave, String(envios + 1), 3600);
  cache.put(hora, String(totalHora + 1), 3600);
  cache.put(dia, String(totalDia + 1), 21600);
  return respuesta({ ok: true, folio: folio });
}

function huella(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s)
    .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}

/* Hoja de cálculo */
function crearHoja() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('HOJA_ID');
  if (id) {
    try {
      const url = SpreadsheetApp.openById(id).getUrl();
      console.log('La hoja ya existe: ' + url);
      return url;
    } catch (err) { console.log('La hoja guardada no se encontró; se crea una nueva.'); }
  }
  const libro = SpreadsheetApp.create(NOMBRE_HOJA);
  const hoja = libro.getSheets()[0].setName('Solicitudes');
  hoja.getRange(1, 1, 1, ENCABEZADOS.length).setValues([ENCABEZADOS])
    .setFontWeight('bold').setBackground('#003E8F').setFontColor('#FFFFFF');
  hoja.setFrozenRows(1);
  [150, 95, 180, 210, 130, 220, 130, 220, 85, 380, 115].forEach((w, i) => hoja.setColumnWidth(i + 1, w));
  hoja.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm');
  hoja.getRange('J2:J').setWrap(true);
  const reglaEstado = SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).build();
  hoja.getRange(2, ENCABEZADOS.length, hoja.getMaxRows() - 1, 1).setDataValidation(reglaEstado);
  props.setProperty('HOJA_ID', libro.getId());
  console.log('Hoja creada: ' + libro.getUrl());
  return libro.getUrl();
}

function guardarFila(v, folio) {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('HOJA_ID')) crearHoja();
  const libro = SpreadsheetApp.openById(props.getProperty('HOJA_ID'));
  const hoja = libro.getSheetByName('Solicitudes') || libro.getSheets()[0];
  const texto = s => /^[=+\-@]/.test(s) ? "'" + s : s;
  const invitados = Number(v('invitados'));
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const usados = new Set(hoja.getLastRow() > 1 ? hoja.getRange(2, 2, hoja.getLastRow() - 1, 1).getValues().map(r => String(r[0])) : []);
    let unico = folio, n = 2;
    while (usados.has(unico)) unico = folio + '-' + n++;
    const fila = [new Date(), unico].concat(
      CAMPOS.map(([k]) => k === 'invitados' && invitados ? invitados : texto(v(k))), ['Nueva']);
    hoja.appendRow(fila);
    return { url: libro.getUrl(), folio: unico };
  } finally { lock.releaseLock(); }
}

/* Correo */
function enviarCorreo(v, folio, hojaUrl) {
  const linea = s => s.replace(/[\r\n]+/g, ' ');
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const filas = CAMPOS.map(([k, l]) =>
    `<tr><td style="padding:8px 14px 8px 0;color:#4F3B15;vertical-align:top;white-space:nowrap"><b>${l}</b></td>` +
    `<td style="padding:8px 0;color:#14243A">${esc(v(k)).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const enlaceHoja = hojaUrl
    ? `<p style="margin-top:16px"><a href="${hojaUrl}" style="color:#003E8F">Ver todas las solicitudes en la hoja</a></p>` : '';
  const html =
    `<div style="font-family:Arial,sans-serif;max-width:600px">` +
    `<h2 style="color:#003E8F;margin:0 0 4px">Nueva solicitud de cotización</h2>` +
    `<p style="color:#4F3B15;margin:0 0 16px">Folio <b>${esc(folio)}</b> · enviada desde el sitio web</p>` +
    `<table style="border-collapse:collapse;font-size:14px">${filas}</table>` + enlaceHoja +
    `<p style="color:#4F3B15;font-size:13px;margin-top:20px">Responde a este correo para escribirle directamente al cliente.</p></div>`;
  const texto = `Nueva solicitud de cotización (${folio})\n\n` + CAMPOS.map(([k, l]) => `${l}: ${v(k)}`).join('\n') +
    (hojaUrl ? `\n\nTodas las solicitudes: ${hojaUrl}` : '');
  const para = destino();
  if (!para) { console.error('Falta la propiedad DESTINO: la solicitud se guardó en la hoja pero no se envió correo.'); throw new Error('Sin DESTINO'); }
  MailApp.sendEmail({
    to: para,
    replyTo: v('correo'),
    name: REMITENTE,
    noReply: true,
    subject: linea(`Solicitud ${folio}: ${v('evento')} · ${v('nombre')} · ${v('fecha')}`),
    body: texto,
    htmlBody: html
  });
}

/* Automatización de estados */
const MESES_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function instalarAutomatizacion() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('HOJA_ID')) crearHoja();
  prepararFechas();
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'alEditar')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'alCambiar')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('alEditar').forSpreadsheet(props.getProperty('HOJA_ID')).onEdit().create();
  ScriptApp.newTrigger('alCambiar').forSpreadsheet(props.getProperty('HOJA_ID')).onChange().create();
  sincronizarReservas(SpreadsheetApp.openById(props.getProperty('HOJA_ID')));
  console.log('Automatización instalada: al marcar una solicitud como Reservado, su fecha pasa a "' + PESTANA_FECHAS + '".');
}

function alEditar(e) {
  const rango = e && e.range;
  if (!rango || rango.getSheet().getName() !== 'Solicitudes') return;
  conciliar(rango.getSheet().getParent());
}

function alCambiar(e) {
  conciliar((e && e.source) || SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('HOJA_ID')));
}

function conciliar(libro) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    libro.toast('El calendario se está actualizando. Intenta de nuevo el cambio en unos segundos.', 'Calendario', 10);
    return;
  }
  try {
    sincronizarReservas(libro);
    CacheService.getScriptCache().remove('fechas');
  } finally {
    lock.releaseLock();
  }
}

function sincronizarReservas(libro) {
  const sol = libro.getSheetByName('Solicitudes');
  if (!sol) return;
  let fechas = libro.getSheetByName(PESTANA_FECHAS);
  if (!fechas) { prepararFechas(); fechas = libro.getSheetByName(PESTANA_FECHAS); }
  const zona = libro.getSpreadsheetTimeZone() || ZONA;
  const n = ENCABEZADOS.length;
  const enCelda = iso => Utilities.parseDate(iso, zona, 'yyyy-MM-dd');
  const avisos = [], ilegibles = [];

  const deseadas = {};
  const solicitudes = sol.getLastRow() > 1 ? sol.getRange(2, 1, sol.getLastRow() - 1, n).getValues() : [];
  solicitudes.forEach(f => {
    const folio = String(f[1] || '').trim();
    if (!folio || String(f[n - 1] || '').trim() !== 'Reservado') return;
    const iso = fechaDeTexto(f[5], zona);
    if (!iso) { ilegibles.push(folio); return; }
    deseadas[folio] = { iso: iso, nombre: String(f[2] || '').trim() };
  });

  const filas = fechas.getLastRow() > 1 ? fechas.getRange(2, 1, fechas.getLastRow() - 1, 2).getValues() : [];
  const borrar = new Set(), vistos = {};
  const choque = (iso, folio, excepto) => {
    const c = filas.find((r, i) => i !== excepto && !borrar.has(i) && aISO(r[0], zona) === iso);
    if (!c) return;
    const [a, m, d] = iso.split('-');
    avisos.push('Ojo: el ' + d + '/' + m + '/' + a + ' ya estaba reservado (' + (String(c[1]).trim() || 'sin nota') + '). Se marcó igual ' + folio + '.');
  };
  filas.forEach((r, i) => {
    const m = String(r[1]).match(/^Folio (\S+) ·/);
    if (!m) return;
    const d = deseadas[m[1]];
    if (!d || vistos[m[1]]) { borrar.add(i); return; }
    vistos[m[1]] = true;
    if (aISO(r[0], zona) !== d.iso) {
      choque(d.iso, m[1], i);
      r[0] = enCelda(d.iso);
      fechas.getRange(i + 2, 1).setValue(r[0]);
    }
  });
  Array.from(borrar).sort((a, b) => b - a).forEach(i => fechas.deleteRow(i + 2));
  Object.keys(deseadas).forEach(folio => {
    if (vistos[folio]) return;
    const d = deseadas[folio];
    choque(d.iso, folio, -1);
    const fila = [enCelda(d.iso), 'Folio ' + folio + ' · ' + d.nombre];
    fechas.appendRow(fila);
    filas.push(fila);
  });

  if (ilegibles.length) avisos.push('No pude leer la fecha de ' + ilegibles.join(', ') + '. Anótala a mano en "' + PESTANA_FECHAS + '".');
  if (avisos.length) libro.toast(avisos.join(' '), 'Calendario', 15);
}

function fechaDeTexto(valor, zona) {
  if (valor instanceof Date) return aISO(valor, zona);
  const t = String(valor || '').toLowerCase().trim();
  const m = t.match(/(\d{1,2})\s+de\s+([a-záéíóúñ]+)\s+de\s+(\d{4})/);
  if (m) {
    const mes = m[2] === 'setiembre' ? 9 : MESES_ES.indexOf(m[2]) + 1;
    if (!mes) return '';
    return aISO(m[3] + '-' + String(mes).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0'));
  }
  return aISO(t);
}

function doGet(e) {
  const accion = e && e.parameter && e.parameter.accion;
  if (accion === 'fechas') {
    try { return respuesta({ ok: true, fechas: leerFechas() }); }
    catch (err) { console.error('Fechas: ' + err); return respuesta({ ok: false, error: 'No se pudieron leer las fechas' }); }
  }
  return respuesta({ ok: true, servicio: 'formulario de contacto' });
}

/* Fechas reservadas */
function prepararFechas() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('HOJA_ID')) crearHoja();
  const libro = SpreadsheetApp.openById(props.getProperty('HOJA_ID'));
  let hoja = libro.getSheetByName(PESTANA_FECHAS);
  if (!hoja) {
    hoja = libro.insertSheet(PESTANA_FECHAS);
    hoja.getRange(1, 1, 1, 2).setValues([['Fecha', 'Nota interna (no se publica)']])
      .setFontWeight('bold').setBackground('#003E8F').setFontColor('#FFFFFF');
    hoja.setFrozenRows(1);
    hoja.setColumnWidth(1, 140);
    hoja.setColumnWidth(2, 360);
    hoja.getRange('A2:A').setNumberFormat('dd/mm/yyyy')
      .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build());
  }
  console.log('Pestaña de fechas lista: ' + libro.getUrl());
  return libro.getUrl();
}

function leerFechas() {
  const cache = CacheService.getScriptCache();
  const guardadas = cache.get('fechas');
  if (guardadas) return JSON.parse(guardadas);
  const props = PropertiesService.getScriptProperties();
  let libro = props.getProperty('HOJA_ID') && SpreadsheetApp.openById(props.getProperty('HOJA_ID'));
  let hoja = libro && libro.getSheetByName(PESTANA_FECHAS);
  if (!hoja) { prepararFechas(); libro = SpreadsheetApp.openById(props.getProperty('HOJA_ID')); hoja = libro.getSheetByName(PESTANA_FECHAS); }
  const filas = hoja.getLastRow() > 1 ? hoja.getRange(2, 1, hoja.getLastRow() - 1, 1).getValues() : [];
  const hoy = Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd');
  const unicas = {};
  const zonaHoja = libro.getSpreadsheetTimeZone() || ZONA;
  filas.forEach(f => { const d = aISO(f[0], zonaHoja); if (d && d >= hoy) unicas[d] = true; });
  const fechas = Object.keys(unicas).sort();
  cache.put('fechas', JSON.stringify(fechas), 60);
  return fechas;
}

function aISO(valor, zona) {
  if (valor instanceof Date && !isNaN(valor)) return Utilities.formatDate(valor, zona || ZONA, 'yyyy-MM-dd');
  const t = String(valor || '').trim();
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/), a, mes, d;
  if (m) { a = +m[1]; mes = +m[2]; d = +m[3]; }
  else if ((m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) { d = +m[1]; mes = +m[2]; a = +m[3]; }
  else return '';
  const f = new Date(Date.UTC(a, mes - 1, d));
  if (f.getUTCFullYear() !== a || f.getUTCMonth() !== mes - 1 || f.getUTCDate() !== d) return '';
  return `${a}-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function respuesta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function probarEnvio() {
  const r = doPost({ parameter: {
    nombre: 'Prueba del sitio', correo: destino(), telefono: '+503 7000-0000', fecha: 'sábado, 20 de febrero de 2027',
    evento: 'Boda', paquete: 'Paquete Celebración ($1,180 USD)', invitados: '100', mensaje: 'Correo de prueba del formulario.'
  } }).getContent();
  console.log(r);
  return r;
}
