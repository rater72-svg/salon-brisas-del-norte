/* =========================================================
   FORMULARIO DE CONTACTO
   ========================================================= */
const DESTINO = 'arnulfo.jimenez@grandecenter.org';
const REMITENTE = 'Sitio web · Salón Brisas del Norte';
const MAX_POR_HORA = 5;
const NOMBRE_HOJA = 'Solicitudes · Salón Brisas del Norte';
const ESTADOS = ['Nueva', 'Contactado', 'Reservado', 'Descartado'];
const PESTANA_FECHAS = 'Fechas reservadas';
const ZONA = 'America/El_Salvador';

const CAMPOS = [
  ['nombre', 'Nombre'], ['correo', 'Correo'], ['telefono', 'Teléfono'], ['fecha', 'Fecha del evento'],
  ['evento', 'Tipo de evento'], ['paquete', 'Paquete'], ['invitados', 'Invitados'], ['mensaje', 'Mensaje']
];
const ENCABEZADOS = ['Recibida', 'Folio'].concat(CAMPOS.map(c => c[1]), ['Estado']);

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return respuesta({ ok: true });

  const v = k => String(p[k] || '').trim().slice(0, 2000);
  const faltan = CAMPOS.map(([k]) => k).filter(k => !v(k));
  if (faltan.length) return respuesta({ ok: false, error: 'Faltan campos: ' + faltan.join(', ') });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('correo'))) return respuesta({ ok: false, error: 'Correo no válido' });

  const cache = CacheService.getScriptCache(), clave = 'envios:' + v('correo').toLowerCase();
  const envios = Number(cache.get(clave) || 0);
  if (envios >= MAX_POR_HORA) return respuesta({ ok: false, error: 'Demasiados envíos, intenta más tarde' });

  const folio = v('folio') || 'BN-' + String(Date.now()).slice(-6);

  let guardada = false, hojaUrl = '';
  try { hojaUrl = guardarFila(v, folio); guardada = true; } catch (err) { console.error('Hoja: ' + err); }

  let enviado = false;
  try { enviarCorreo(v, folio, hojaUrl); enviado = true; } catch (err) { console.error('Correo: ' + err); }

  if (!guardada && !enviado) return respuesta({ ok: false, error: 'No se pudo registrar la solicitud' });
  cache.put(clave, String(envios + 1), 3600);
  return respuesta({ ok: true, folio: folio });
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
  const fila = [new Date(), folio].concat(
    CAMPOS.map(([k]) => k === 'invitados' && invitados ? invitados : texto(v(k))), ['Nueva']);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { hoja.appendRow(fila); } finally { lock.releaseLock(); }
  return libro.getUrl();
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
  MailApp.sendEmail({
    to: DESTINO,
    replyTo: v('correo'),
    name: REMITENTE,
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
  ScriptApp.newTrigger('alEditar').forSpreadsheet(props.getProperty('HOJA_ID')).onEdit().create();
  console.log('Automatización instalada: al marcar una solicitud como Reservado, su fecha pasa a "' + PESTANA_FECHAS + '".');
}

function alEditar(e) {
  const rango = e && e.range;
  if (!rango) return;
  const hoja = rango.getSheet();
  const colEstado = ENCABEZADOS.length;
  if (hoja.getName() !== 'Solicitudes') return;
  if (rango.getColumn() > colEstado || rango.getLastColumn() < colEstado) return;
  const desde = Math.max(rango.getRow(), 2), hasta = rango.getLastRow();
  if (hasta < desde) return;
  const libro = hoja.getParent();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const filas = hoja.getRange(desde, 1, hasta - desde + 1, colEstado).getValues();
    filas.forEach(f => sincronizarFila(libro, f));
    CacheService.getScriptCache().remove('fechas');
  } finally {
    lock.releaseLock();
  }
}

function sincronizarFila(libro, f) {
  const folio = String(f[1] || '').trim(), nombre = String(f[2] || '').trim();
  const estado = String(f[ENCABEZADOS.length - 1] || '').trim();
  if (!folio) return;
  let fechas = libro.getSheetByName(PESTANA_FECHAS);
  if (!fechas) { prepararFechas(); fechas = libro.getSheetByName(PESTANA_FECHAS); }
  const zona = libro.getSpreadsheetTimeZone() || ZONA;
  const marca = 'Folio ' + folio + ' ·';
  const filas = fechas.getLastRow() > 1 ? fechas.getRange(2, 1, fechas.getLastRow() - 1, 2).getValues() : [];
  const propias = [];
  filas.forEach((r, i) => { if (String(r[1]).indexOf(marca) === 0) propias.push(i + 2); });

  if (estado !== 'Reservado') {
    propias.reverse().forEach(n => fechas.deleteRow(n));
    return;
  }
  const iso = fechaDeTexto(f[5], zona);
  if (!iso) {
    libro.toast('No pude leer la fecha de la solicitud ' + folio + '. Anótala a mano en "' + PESTANA_FECHAS + '".', 'Calendario', 10);
    return;
  }
  const valor = Utilities.parseDate(iso, zona, 'yyyy-MM-dd');
  if (propias.length) {
    propias.slice(1).reverse().forEach(n => fechas.deleteRow(n));
    if (aISO(filas[propias[0] - 2][0], zona) !== iso) fechas.getRange(propias[0], 1).setValue(valor);
    return;
  }
  const choque = filas.find(r => aISO(r[0], zona) === iso);
  if (choque) {
    const [a, m, d] = iso.split('-');
    libro.toast('Ojo: el ' + d + '/' + m + '/' + a + ' ya estaba reservado (' + (String(choque[1]).trim() || 'sin nota') + '). Se marcó igual ' + folio + '.', 'Calendario', 15);
  }
  fechas.appendRow([valor, marca + ' ' + nombre]);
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
    nombre: 'Prueba del sitio', correo: DESTINO, telefono: '+503 7000-0000', fecha: 'sábado, 20 de febrero de 2027',
    evento: 'Boda', paquete: 'Paquete Celebración ($650 USD)', invitados: '100', mensaje: 'Correo de prueba del formulario.', folio: 'BN-PRUEBA'
  } }).getContent();
  console.log(r);
  return r;
}
