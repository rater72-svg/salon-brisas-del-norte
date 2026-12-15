/* =========================================================
   FORMULARIO DE CONTACTO
   ========================================================= */
const DESTINO = 'arnulfo.jimenez@grandecenter.org';
const REMITENTE = 'Sitio web · Salón Brisas del Norte';
const MAX_POR_HORA = 5;

const CAMPOS = [
  ['nombre', 'Nombre'], ['correo', 'Correo'], ['telefono', 'Teléfono'], ['fecha', 'Fecha del evento'],
  ['evento', 'Tipo de evento'], ['paquete', 'Paquete'], ['invitados', 'Invitados'], ['mensaje', 'Mensaje']
];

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
  const linea = s => s.replace(/[\r\n]+/g, ' ');
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const filas = CAMPOS.map(([k, l]) =>
    `<tr><td style="padding:8px 14px 8px 0;color:#4F3B15;vertical-align:top;white-space:nowrap"><b>${l}</b></td>` +
    `<td style="padding:8px 0;color:#14243A">${esc(v(k)).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const html =
    `<div style="font-family:Arial,sans-serif;max-width:600px">` +
    `<h2 style="color:#003E8F;margin:0 0 4px">Nueva solicitud de cotización</h2>` +
    `<p style="color:#4F3B15;margin:0 0 16px">Folio <b>${esc(folio)}</b> · enviada desde el sitio web</p>` +
    `<table style="border-collapse:collapse;font-size:14px">${filas}</table>` +
    `<p style="color:#4F3B15;font-size:13px;margin-top:20px">Responde a este correo para escribirle directamente al cliente.</p></div>`;
  const texto = `Nueva solicitud de cotización (${folio})\n\n` + CAMPOS.map(([k, l]) => `${l}: ${v(k)}`).join('\n');

  try {
    MailApp.sendEmail({
      to: DESTINO,
      replyTo: v('correo'),
      name: REMITENTE,
      subject: linea(`Solicitud ${folio}: ${v('evento')} · ${v('nombre')} · ${v('fecha')}`),
      body: texto,
      htmlBody: html
    });
  } catch (err) {
    return respuesta({ ok: false, error: 'No se pudo enviar el correo' });
  }
  cache.put(clave, String(envios + 1), 3600);
  return respuesta({ ok: true, folio: folio });
}

function doGet() {
  return respuesta({ ok: true, servicio: 'formulario de contacto' });
}

function respuesta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function probarEnvio() {
  return doPost({ parameter: {
    nombre: 'Prueba del sitio', correo: DESTINO, telefono: '+503 7000-0000', fecha: 'sábado, 20 de febrero de 2027',
    evento: 'Boda', paquete: 'Paquete Celebración ($650 USD)', invitados: '100', mensaje: 'Correo de prueba del formulario.', folio: 'BN-PRUEBA'
  } }).getContent();
}
