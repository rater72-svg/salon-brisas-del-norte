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
