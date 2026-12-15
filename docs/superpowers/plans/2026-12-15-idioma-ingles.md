# Sitio en inglés — plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** botón ES | EN que traduce todo lo visible sin cambiar lo que se envía.
**Architecture:**
- `js/i18n-en.js` (diccionario: `text`, `html`, `titles`, `patterns`) y `js/i18n.js` (módulo `I18N`), cargados antes de `js/01-datos.js`.
- `I18N.init()` se llama en `12-main.js` después de `CAL.init()` y antes de `router()`.
- La traducción va por nodos de texto y atributos, con `MutationObserver` para lo que se agregue después. Los títulos partidos por FX se traducen completos con `FX.splitTitle` expuesto.
**Spec:** docs/superpowers/specs/2026-12-15-idioma-ingles-design.md

## Global Constraints
- Nunca tocar `value`, `<input>` ni `<textarea>`.
- Lo enviado (cuerpo del POST y textos de WhatsApp) debe ser idéntico en ES y en EN.
- Al volver a ES, el `innerHTML` de `<main>` y del pie debe ser idéntico al original.
- Comentarios solo como títulos de sección.

## Review Focus
1. Código que reescribe un nodo ya traducido (`textContent` nuevo en español) → se traduce el texto nuevo y al volver a ES queda ese texto nuevo, no el viejo.
2. Navegar con EN activo → `<title>` en inglés.
3. Re-render de la galería, del calendario o de las historias con EN → todo en inglés.
4. Un texto del usuario igual a una frase del diccionario («Boda») en el resumen → no se traduce.
5. Cambiar de idioma con el formulario a medias → los valores escritos no cambian.

### Task 1: motor, botón y valores
**Files:** Create `js/i18n.js`, `js/i18n-en.js` (con unas pocas entradas), `tests/idioma.js`, `css/20-idioma.css` · Modify `index.html` (botón, scripts, `value` de las opciones), `js/07-efectos.js` (exponer `splitTitle`), `js/12-main.js`, `tests/estructura.js` si hace falta.
**Interfaces:** `I18N.init()`, `I18N.set(lang)`, `I18N.lang()`, `I18N.tx(es): string|null`, `I18N.initialLang(guardado, navLang)`.
- [ ] Escribir las pruebas de ida y vuelta, recuerdo, idioma inicial, envío idéntico, Review Focus 1, 4 y 5, y botón visible en celular; verlas fallar.
- [ ] Implementar; verlas pasar.
- [ ] Commit.

### Task 2: traducción completa
- [ ] Escribir la prueba de cobertura (recorre vistas y estados dinámicos; lista los textos y atributos en español que quedan). Verla fallar con la lista completa.
- [ ] Escribir las traducciones en `js/i18n-en.js` hasta dejar la lista vacía.
- [ ] Commit.

### Task 3: títulos, éxito y horario
- [ ] Prueba: títulos animados en inglés con sus spans `.wi`, animación intacta y ES idéntico; resumen con `data-i18n-skip` en nombre, correo, teléfono y mensaje; «(hora de El Salvador)» en los dos lugares.
- [ ] Implementar; pasar toda la suite en ES y las pruebas clave en EN.
- [ ] Commit.
