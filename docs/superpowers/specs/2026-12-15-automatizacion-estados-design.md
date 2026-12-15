# Estado «Reservado» → fecha en el calendario — diseño corto

**Por qué:** que el anfitrión solo cambie el Estado de la solicitud y el calendario del sitio se actualice solo, sin anotar la fecha dos veces.

**Objetivos**
- Al pasar una solicitud a «Reservado», agregar su fecha a «Fechas reservadas» con la nota interna «Folio BN-… · Nombre».
- Al quitarle «Reservado», borrar solo la fila de ese folio.
- Si la fecha ya estaba reservada por otro folio, se marca igual y aparece un aviso en la hoja.
- Si la fecha no se puede leer, aparece un aviso y no se agrega nada.
- La memoria de 60 s del sitio se borra en cada cambio.

**No objetivos:** tocar las filas agregadas a mano; impedir reservas dobles; enviar correos al cliente.

**Restricciones:** el script es independiente de la hoja (aplicación web), por eso necesita un activador instalable `onEdit`, creado por `instalarAutomatizacion()`. La fecha de «Solicitudes» es texto en español («sábado, 20 de febrero de 2027»); también se aceptan fechas reales y «dd/mm/aaaa».

## Enfoques
1. **Activador instalable onEdit en el mismo script** (elegido): un solo proyecto, inmediato y sin cuotas extra.
2. Script vinculado a la hoja con `onEdit` simple: obliga a mantener un segundo proyecto, y los activadores simples no pueden abrir otras hojas con permisos.
3. Revisión periódica cada pocos minutos: tiene retraso y gasta cuota sin necesidad.

## Cómo funciona
`alEditar(e)` ignora otras pestañas y las ediciones que no tocan la columna Estado. Para cada fila editada sincroniza de forma idempotente:
- **Estado «Reservado»:** debe existir una fila con la nota `Folio X · …` y la fecha correcta.
- **Cualquier otro estado:** no debe existir esa fila.

Usa `LockService` para evitar choques y `toast` para los avisos. Las fechas nuevas se escriben como `Date` en la zona de la hoja.
