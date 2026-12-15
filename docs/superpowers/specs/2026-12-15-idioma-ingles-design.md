# Sitio en inglés (ES | EN) — diseño

## Intención
Salvadoreños que viven en Estados Unidos organizan eventos para su familia en Chalatenango y muchos leen mejor en inglés. Un botón ES | EN cambia todo lo que se ve en el sitio. Es **solo visual**: lo que llega al salón (correo, hoja de Google, mensajes de WhatsApp) sigue siempre en español.

## Objetivos
- Botón ES | EN siempre visible en el encabezado, en escritorio y en celular, en todas las páginas, incluida Contacto.
- Traducción completa y cuidada de lo que se ve:
  - Todas las vistas, incluidas las dos políticas.
  - Textos que genera el código: paquetes, historias, galería, filtros, momentos, cotización rápida, mensajes de validación, avisos, «Abierto ahora / Cerrado ahora», calendario (meses, días, estados, leyenda), pantalla de éxito, resumen y títulos de pestaña.
  - Atributos visibles o leídos por lectores de pantalla: `placeholder`, `aria-label`, `alt`, `title`.
  - `<html lang>` y la meta descripción.
- Idioma inicial:
  - Lo que el visitante eligió antes (guardado en `localStorage`, clave `idioma`).
  - Si no eligió nada, inglés cuando `navigator.language` empieza con `en`; si no, español.
- Cambiar de idioma es instantáneo y sin recargar. Volver a español deja el texto exactamente como estaba.
- Para este público: el horario muestra «(hora de El Salvador)» / «(El Salvador time)» y los teléfonos muestran +503.

## No objetivos
- Traducir el correo, la hoja o el script de Google (no se tocan).
- Traducir el mensaje que el cliente escribe: llega tal cual.
- URLs separadas por idioma o SEO en inglés.
- Otros idiomas, aunque el mecanismo lo permitiría.

## Anti-objetivos
- Que cualquier dato enviado cambie según el idioma: tipo de evento, paquete, fecha, folio o textos de WhatsApp.
- Que el cambio de idioma rompa la validación, el calendario, las animaciones o las pruebas.
- Mostrar una mezcla de idiomas: con EN activo no debe quedar texto en español visible, salvo nombres propios.

## Restricciones
- Sitio estático sin compilación: HTML, CSS y JS que se cargan en orden. Comentarios solo como títulos de sección.
- Las pruebas son scripts que corren en la consola del navegador (`tests/*.js`).
- Precios en USD en ambos idiomas.
- Nombres que no se traducen: Salón Brisas del Norte, Chalatenango, Barrio El Centro, Parque Central José Matías Delgado y las direcciones.
- Los paquetes sí se traducen al mostrarse: Essential, Celebration, All-Inclusive Package.

## Enfoques
1. **Diccionario dentro del mismo sitio** (elegido por el usuario): textos en inglés en `js/i18n-en.js`, aplicados por un módulo de idioma. Una sola página y traducción cuidada.
2. Copia del sitio en `/en/`: duplica el mantenimiento y se desincroniza.
3. Widget de Google Translate: traducción mecánica, sin control y con la marca de Google.

## Cómo se construye (decisiones tomadas)
- **Módulo `I18N`** (`js/i18n.js`) y **diccionario** (`js/i18n-en.js`), cargados antes que los demás scripts del sitio.
- **Diccionario con dos partes:**
  - Frases exactas: texto en español, con los espacios normalizados, → texto en inglés.
  - Patrones para textos con números o nombres: expresión regular → función. Por ejemplo «Capacidad del X: hasta N invitados.», las fechas largas en español, «diciembre 2026» o las etiquetas de los días del calendario.
- **Traducción por nodos de texto:**
  - Con EN activo, el módulo recorre los nodos de texto y los atributos traducibles. Guarda el original en español de cada uno (WeakMap) y lo reemplaza por su versión en inglés.
  - Un `MutationObserver` traduce al momento todo lo que el código agregue o cambie después, así los módulos existentes no necesitan saber del idioma.
  - Al volver a ES, se restauran los originales y se apaga el observador.
- **Frases partidas por enlaces o negritas** (por ejemplo «Acepto las <a>…</a> y la <a>…</a>»): el elemento padre lleva `data-i18n-html="clave"` y se reemplaza su HTML completo por la versión en inglés del diccionario, guardando el original.
- **Valores enviados:**
  - Todas las `<option>` de Tipo de evento (Contacto y cotización rápida) llevan `value` explícito en español; el módulo nunca toca `value`.
  - El código de envío ya arma los datos desde `PACKAGES`, `toLocaleDateString('es-SV')` y los `value`, así que siguen en español.
  - Los textos de WhatsApp siguen en español.
- **Cosas a excluir:**
  - `data-i18n-skip` en nodos que no se traducen: lo que escribe el usuario, los valores enviados mostrados en el resumen cuando corresponda, correos y teléfonos.
  - `<input>`, `<textarea>` y los valores de los campos nunca se tocan.
- **Botón:** `<button class="lang-toggle">` con «ES» y «EN» en `.header-cta`, antes del menú móvil.
  - Muestra resaltado el idioma activo y usa `aria-pressed`.
  - Su etiqueta accesible es bilingüe y fija: «Cambiar idioma / Change language».
  - Al cambiar, actualiza `<html lang>`, `document.title` y la meta descripción.
- **Pantalla de éxito:** el resumen se ve en inglés (etiquetas, tipo de evento y fecha), pero lo enviado no cambia.
- **Toasts:** pasan por el observador.

## Pruebas (`tests/idioma.js`)
1. **Cobertura:**
   - Con EN activo, recorre cada vista y cada estado dinámico (galería, cada filtro, visor, formulario con todos los errores, éxito, aviso de envío fallido, calendario con reservas simuladas y con error, cotización rápida con avisos, historias).
   - Junta los nodos de texto visibles y los atributos traducibles que siguen en español: los que no están entre los textos en inglés del diccionario ni en la lista de nombres propios, números, correos o teléfonos.
   - La lista debe quedar vacía.
2. **Envío:** con EN activo y `fetch` simulado, todo lo enviado es idéntico a lo que se envía con ES (Tipo de evento, paquete, fecha legible en español, folio). Los enlaces de WhatsApp siguen en español.
3. **Ida y vuelta:** al volver a ES, el `innerHTML` de `<main>` y del pie es idéntico al original.
4. **Recuerdo e idioma inicial:** se recuerda la elección; con `navigator.language` en inglés y sin elección guardada, el sitio arranca en EN.
5. **Lo existente:** con EN activo, `regresion`, `calendario`, `envio` y `contacto-cta` siguen pasando (o sus chequeos de texto se adaptan al idioma).

## Lo que queda a criterio del constructor
- La redacción exacta en inglés, en tono cálido y claro (inglés de Estados Unidos).
- El estilo visual del botón dentro de la paleta.
- Cómo organizar las claves `data-i18n-html`.
- Si alguna prueba existente se corre también en inglés o solo la nueva.

## Decisiones tras la lectura del revisor (a criterio del constructor)
- **Títulos animados** (`FX.splitTitle`, `h1/h2.t-serif` y `.t-bold`): se traducen como una unidad. El módulo guarda el `innerHTML` original del título ya partido, pone el texto en inglés (con su `<span>` resaltado, si lo tiene, vía `data-i18n-html`) y vuelve a llamar a `FX.splitTitle` sobre ese elemento, conservando las clases de estado (`in`, `done`). Al volver a ES restaura el `innerHTML` guardado, así que el resultado es idéntico. El observador ignora los cambios que hace el propio módulo.
- **Horario:** «(hora de El Salvador)» se agrega también en español, en la tabla «Horario de atención» de Contacto y en la pregunta frecuente de visitas. Su versión en inglés es «(El Salvador time)».
- **Pantalla de éxito:** en inglés se ven las etiquetas, el tipo de evento, el paquete («Celebration Package ($650 USD)») y la fecha. Nombre, correo, teléfono y mensaje nunca se traducen: `showSuccess` les pone `data-i18n-skip`, el único cambio de idioma en `06-contacto.js` además de los `value`. La prueba de cobertura excluye los nodos con `data-i18n-skip`.
- **Títulos de pestaña:** el observador vigila `<title>`, que se reescribe en cada navegación.
- **Paquetes:** «Essential Package», «Celebration Package», «All-Inclusive Package»; en el selector visual, sin «Package».
- **Primera carga en EN:** el idioma se aplica en `12-main.js` antes de `router()` y del primer pintado. No debe verse el español ni un instante.
