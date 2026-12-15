# Calendario de disponibilidad — diseño corto

**Por qué:** que el cliente vea qué fechas ya están reservadas sin tener que escribir a los anfitriones, y que estos reciban menos consultas por fechas ocupadas.

**Objetivos**
- Calendario mensual en Contacto con los días ocupados marcados.
- Al tocar un día libre, se llena la fecha del formulario.
- Aviso «Esa fecha ya está reservada» si el cliente elige una fecha ocupada, en el formulario de Contacto y en la cotización rápida de Inicio.
- Los anfitriones registran las reservas, vengan de donde vengan, en una pestaña «Fechas reservadas» de la hoja que ya usan.

**No objetivos:** reservar o pagar en línea; pasar las fechas automáticamente desde la columna Estado; bloquear la fecha en el servidor (una solicitud es una cotización, no una reserva); mostrar horarios dentro del día.

**Anti-objetivos:** mostrar quién reservó o las notas internas; que una falla de Google rompa el formulario.

**Restricciones:** el sitio es estático (HTML, CSS y JS sin compilación); el script de Apps Script ya publicado sirve de API y su URL no debe cambiar; un solo evento por día (decisión mía, porque los paquetes duran de 4 a 8 horas).

## Enfoques
1. **Pestaña «Fechas reservadas» en la hoja + el script publica la lista** (elegido). Los anfitriones ya trabajan en esa hoja, sirve para reservas de cualquier origen y no agrega servicios.
2. Google Calendar con las reservas como eventos y el script leyéndolas: más cómodo si ya usaran Calendar, pero agrega otra herramienta y otro permiso.
3. Derivar las fechas de la columna Estado de «Solicitudes»: no cubre reservas por WhatsApp o en persona, y la fecha está guardada como texto.

## Cómo funciona
- **Hoja:** pestaña «Fechas reservadas» con las columnas Fecha (validación de fecha) y Nota interna. La crea `prepararFechas()`, y también se crea sola si falta.
- **Script:** `doGet` con `?accion=fechas` responde `{ ok: true, fechas: ['2027-02-20', …] }`: fechas desde hoy, únicas, ordenadas, en formato aaaa-mm-dd con la hora de El Salvador. Acepta celdas con fecha real o con texto «dd/mm/aaaa» o «aaaa-mm-dd»; ignora lo demás. Guarda la respuesta 60 segundos en caché. Sin `accion`, responde como antes.
- **Sitio:** el módulo `CAL` (`js/13-calendario.js`) carga las fechas una vez y las comparte con Contacto y con Inicio.
  - **Tarjeta «Disponibilidad»** en Contacto: a la derecha del formulario en escritorio y antes del formulario en celular. Muestra un mes, con flechas desde el mes actual hasta 18 meses después.
  - **Días:** los reservados van tachados y en gris (no se pueden elegir), los pasados apagados y los libres en blanco. La fecha elegida aparece resaltada.
  - Debajo, la leyenda y la nota «Disponibilidad actualizada por el salón; tu fecha se confirma al reservar».
  - **Mientras carga:** «Cargando disponibilidad…». **Si falla:** «No pudimos cargar la disponibilidad» con el enlace a WhatsApp; el formulario funciona igual.
  - **Validación:** la regla de la fecha en Contacto rechaza los días reservados con su propio mensaje. La cotización rápida muestra el aviso en su caja y no envía si la fecha está ocupada.
- **Pruebas:** `tests/calendario.js`, con `fetch` simulado.

## Queda a criterio del constructor
Colores exactos dentro de la paleta, el texto de las etiquetas accesibles y la navegación con teclado entre días.
