# Calendario de disponibilidad — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** mostrar en Contacto un calendario con las fechas reservadas y avisar cuando el cliente elige una fecha ocupada.

**Architecture:** el Apps Script publicado expone `?accion=fechas`, que lee la pestaña «Fechas reservadas» de la hoja. El módulo `CAL` del sitio carga esa lista una vez, dibuja la tarjeta «Disponibilidad» y ofrece `CAL.isBooked(iso)` a la validación de Contacto y a la cotización rápida.

**Tech Stack:** HTML/CSS/JS sin compilación; Google Apps Script; pruebas en la consola del navegador (`tests/*.js`) y simulación con Node para el script.

**Spec:** `docs/superpowers/specs/2026-12-15-calendario-disponibilidad-design.md`

## Global Constraints
- La URL del script (`CONTACT.endpoint`) no cambia; `doGet` sin `accion` responde como antes.
- Fechas siempre en formato `aaaa-mm-dd` con la zona `America/El_Salvador`.
- La respuesta pública nunca incluye notas internas ni nombres.
- Si la carga falla, el formulario funciona igual que hoy.
- Comentarios solo como títulos de sección (convención del proyecto).
- Los colores salen de los tokens de `css/01-tokens.css`.

## Review Focus
1. Celda con texto no válido o vacía en la hoja → se ignora, no rompe la respuesta.
2. Fecha reservada que llega por la URL (`#/contacto?fecha=…`) o por la cotización rápida → el formulario la marca como inválida.
3. Respuesta lenta: el cliente elige una fecha antes de que carguen las reservas → al llegar la lista se revalida esa fecha.
4. Cambio de mes en los límites (mes actual / +18) → las flechas se desactivan.
5. Diferencia de zona horaria: «hoy» se calcula con la hora de El Salvador, igual que `tomorrowISO`.

---

### Task 1: Script — pestaña de fechas y lista pública

**Files:** Modify `apps-script/contacto.gs` · Test: simulación con Node en el scratchpad

**Interfaces:** Produces `GET {endpoint}?accion=fechas` → `{ ok: true, fechas: string[] }`; `prepararFechas(): string` (URL de la hoja).

- [ ] Escribir la simulación: celdas con `Date`, «20/02/2027», «2027-03-06», texto basura, celda vacía, fecha pasada y fecha duplicada. Debe devolver solo las válidas desde hoy, únicas y ordenadas, y `doGet` sin parámetros debe responder igual que antes.
- [ ] Correrla y verla fallar (no existe `accion=fechas`).
- [ ] Implementar `prepararFechas()`, `leerFechas()` y la rama de `doGet`, con caché de 60 s.
- [ ] Correr la simulación: todo pasa.
- [ ] Commit.

### Task 2: Calendario en Contacto

**Files:** Create `js/13-calendario.js`, `css/19-calendario.css`, `tests/calendario.js` · Modify `index.html` (tarjeta y carga de archivos), `js/12-main.js` (`CAL.init()`), `css/09-contacto.css` y `css/12-responsive.css` (ubicación en la cuadrícula)

**Interfaces:** Consumes `CONTACT.endpoint`. Produces `CAL.init()`, `CAL.ready: Promise`, `CAL.isBooked(iso): boolean`, `CAL.onChange(fn)`; evento: al elegir un día se asigna `#fDate` y se dispara `input`/`change`.

- [ ] Prueba con `fetch` simulado. Debe cumplir:
  - Mientras carga, aparece «Cargando disponibilidad…».
  - Los días reservados quedan deshabilitados y con la clase `is-booked`.
  - Un día libre llena `#fDate`.
  - Las flechas se desactivan en los límites.
  - Si la carga falla, aparece el mensaje con WhatsApp.
  - En escritorio la tarjeta queda a la derecha del formulario; en celular, antes.
  - Ninguna petición lleva datos del cliente.
- [ ] Verla fallar.
- [ ] Implementar.
- [ ] Verla pasar, junto con `estructura.js` (que debe reconocer los archivos nuevos).
- [ ] Commit.

### Task 3: Avisos de fecha ocupada

**Files:** Modify `js/06-contacto.js` (regla `fDate` y mensaje), `index.html` (mensaje), `js/03-home.js` (cotización rápida) · Test: ampliar `tests/calendario.js`

- [ ] Agregar las pruebas:
  - En Contacto, una fecha reservada da el error «Esa fecha ya está reservada…».
  - Una fecha reservada que llega por la URL también queda marcada.
  - En la cotización rápida aparece el aviso y no se navega.
  - Cuando la lista llega tarde, se revalida la fecha ya escrita.
- [ ] Verlas fallar.
- [ ] Implementar.
- [ ] Verlas pasar, junto con la suite completa (`regresion`, `envio`, `contacto-cta` y las demás).
- [ ] Commit.

## Verificación final
- La suite completa en el navegador está en verde.
- Captura de pantalla de Contacto en escritorio y en celular.
- Revisión de todo el cambio de la rama.
