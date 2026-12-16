# Asistente guiado Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un asistente de preguntas frecuentes dentro del botón flotante, bilingüe y sin servidor.

**Architecture:** `js/asistente-datos.js` define los temas (claves por idioma, respuestas, acción). `js/14-asistente.js` expone `ASIS` con un buscador puro `responder()` y el panel. `css/21-asistente.css` da estilo. Se carga con `?v=` como los demás archivos.

**Tech Stack:** HTML/CSS/JS sin dependencias; pruebas de consola del navegador como las de `tests/`.

**Spec:** docs/superpowers/specs/2026-12-16-asistente-guiado-design.md

## Global Constraints
- WhatsApp `https://wa.me/50378459210`, siempre `target="_blank" rel="noopener"`.
- Datos de paquetes desde `PACKAGES`, `tarifa()`, `money()`, `MAX_INVITADOS` de `js/01-datos.js`.
- Todo el panel lleva `data-i18n-skip`; el idioma se lee de `I18N.lang()`.
- Versión de archivos: `?v=2026121601` en todos los propios.

## Review Focus
- Texto del visitante con HTML (`<img onerror>`): se muestra como texto, no se ejecuta.
- Preguntas sin tildes, en mayúsculas o con signos: encuentran el mismo tema.
- Números que no son invitados («¿abren el 24?»): no deben dar respuesta de invitados.
- Cambio de idioma con el panel abierto: saludo y sugerencias en el idioma nuevo.
- Teclado: Esc cierra y devuelve el foco al botón.

---

### Task 1: Buscador y respuestas
**Files:** Create `js/asistente-datos.js`, `js/14-asistente.js` (solo `responder`); Test `tests/asistente.js` (parte lógica).
**Interfaces:** Produces `ASIS.responder(texto: string, lang: 'es'|'en') -> { id: string, texto: string, accion?: { texto: string, href: string } }`; ids: reservar, precios, incluye, capacidad, parqueo, horas, proveedores, visita, ubicacion, pago, cancelacion, garantia, reglas, disponibilidad, eventos, contacto, saludo, gracias, invitados, nada.
- [ ] Prueba: `responder('¿Cuánto cuesta?','es').id==='precios'` y contiene `$350`, `$650`, `$1,150`; `'como aparto mi fecha'`→reservar; `'PARQUEO?'`→parqueo; `'para 45 personas'`→invitados con `Paquete Esencial` y `$350`; `80`→invitados con «Pendiente de cotización» y Esencial; `130`→Celebración pendiente; `250`→menciona 200; `'¿abren el 24 de diciembre?'` no es invitados; `'tienen piscina'`→nada con acción a wa.me y la pregunta codificada; `responder('how much does it cost','en')` en inglés con `Essential Package`; `responder('¿cuánto cuesta?','en')` responde en inglés; cambiar `PACKAGES[0].price` cambia la respuesta.
- [ ] Ejecutarla: falla (ASIS no existe).
- [ ] Implementar: normalizar (minúsculas, sin tildes, sin signos); puntuación = suma de palabras de cada clave encontrada como frase completa; gana el mayor; número de invitados solo si viene junto a invitados/personas/guests/people/pax o «para N».
- [ ] Ejecutarla: pasa. Commit.

### Task 2: Panel y botón
**Files:** Modify `index.html` (cargar archivos, `?v=`), `js/12-main.js` (`ASIS.init()`); Create `css/21-asistente.css`; Test `tests/asistente.js` (parte interfaz).
**Interfaces:** Consumes Task 1. Produces `ASIS.init()`, `ASIS.abrir()`, `ASIS.cerrar()`; panel `#asis` con `role="dialog"`, registro `aria-live="polite"`, formulario `#asisForm`, campo `#asisInput`, enlace `#asisWa`.
- [ ] Prueba: clic en `.fab-wa` no navega y abre `#asis` con `aria-expanded="true"` y foco en el campo; 6 sugerencias; tocar una agrega mensaje del visitante y del asistente; enviar texto escrito responde; `<img src=x onerror=…>` no crea `img`; `#asisWa` va a wa.me en pestaña nueva; Esc cierra y el foco vuelve al botón; `I18N.set('en')` pone el saludo y sugerencias en inglés; `tests/estructura.js`, `tests/idioma.js`, `tests/idioma-cobertura.js` y `tests/inicio-reservar.js` siguen pasando.
- [ ] Ejecutarla: falla. Implementar. Ejecutarla: pasa. Commit.

### Task 3: Kit y manual
- [ ] Añadir el asistente al kit de marca y al manual del salón (fuera del repositorio).
