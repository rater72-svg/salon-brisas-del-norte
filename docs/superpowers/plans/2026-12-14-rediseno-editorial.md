# Rediseño Editorial + Títulos Gruesos: plan de implementación

> **Para agentes:** SUB-SKILL REQUERIDA: usa superpowers:subagent-driven-development o superpowers:executing-plans para implementar este plan tarea por tarea. Los pasos usan casillas (`- [ ]`) para el seguimiento.

**Objetivo:** Rediseñar visualmente `index.html` con la dirección "Editorial elegante" y títulos gruesos alternados por sección, sin perder ninguna función existente.

**Arquitectura:** Mismo archivo único. Se reemplaza el CSS y el marcado visual sección por sección. El JS se conserva, igual que todos los IDs y atributos `data-*` de los que depende. Dos clases tipográficas (`.t-serif`, `.t-bold`) definen qué estilo lleva cada título.

**Stack:** HTML5, CSS3 y JS vanilla; Google Fonts (Fraunces y Plus Jakarta Sans). Las pruebas se hacen en el navegador con `javascript_tool` sobre el archivo local.

**Spec:** `docs/2026-12-14-rediseno-editorial-design.md`

## Restricciones globales
- Colores permitidos: `#C8F0FC`, `#B7DBF4`, `#9AB8DC`, `#84A2CF`, `#6C82BB`, `#FFFFFF`, `#1E293B` y neutros oscuros/grises (`#475569`, `#E2E8F0`).
- Fuentes: Fraunces (300/600, cursiva 300/400) para `.t-serif`; Plus Jakarta Sans (400–800) para todo lo demás. `.t-bold` = peso 800 con `letter-spacing:-.04em`.
- **Serif:** hero de Home, Quienes Somos, Galery, reseñas y legales. **Gruesa:** Paquetes, cifras, Contacto, confirmación y CTA de cierre.
- No se cambia ningún ID ni `data-*` usado por el JS: `heroGrid`, `data-photo`, `quickQuote`, `qq*`, `miniPkgs`, `data-quote`, `pkgGrid`, `filters`, `gallery`, `lightbox`, `lb*`, `contactForm`, `f*`, `e*`, `pkgPicker`, `success`, `summaryList`, `folio`, `waConfirm`, `newRequest`, `openBadge`, `toast`, `data-view`, `data-route`, `data-src`.
- Cero `href="#"` o vacío. Footer en `#6C82BB` con texto blanco y acentos en `#C8F0FC`. Texto `© 2026 Salón Brisas del Norte. Todos los derechos reservados.` sin cambios.
- No hay repositorio git: los pasos de "commit" se sustituyen por correr `tests/regresion.js` y que pase.

## Foco de revisión
1. **Móvil a 375 px:** las composiciones asimétricas (foto superpuesta, panel lateral) deben apilarse sin scroll horizontal (`scrollWidth === innerWidth`). La prueba va en la Tarea 7.
2. **Sin internet (fotos que fallan):** el placeholder debe verse bien también dentro de los marcos superpuestos. Lo cubre `tests/regresion.js`: imágenes con `data-failed` mantienen `naturalWidth > 0`.
3. **Contraste de títulos sobre bloques de color:** la palabra resaltada en `#6C82BB` sobre `#C8F0FC` debe ir en ≥ 28 px y peso 800 (texto grande). Sobre el fondo `#6C82BB` se resalta en `#C8F0FC`. La prueba va en la Tarea 7.
4. **El header sticky no tapa las anclas:** al volver de "Cotizar este paquete" a Contacto, el título del formulario queda visible. Prueba en la Tarea 6.
5. **Enfoque por teclado:** los botones nuevos (CTA del hero, foto superpuesta clicable) muestran `:focus-visible`. Prueba en la Tarea 2.

---

### Tarea 1: Script de regresión + sistema tipográfico

**Archivos:**
- Crear: `tests/regresion.js`
- Modificar: `index.html` (`<head>` y bloque de tokens CSS)

**Interfaces:**
- Produce: las clases `.t-serif` (Fraunces 300, `em` en cursiva color `#6C82BB`), `.t-bold` (800, `span` en `#6C82BB`, y en `#C8F0FC` dentro de `.band-dark`), `.kicker` (11 px, mayúsculas, `letter-spacing:.24em`, `#6C82BB`), `.band-ice` (fondo `#C8F0FC`), `.band-dark` (fondo `#6C82BB`, texto blanco), `.framed` (borde blanco de 8 px + sombra grande).
- Produce: `tests/regresion.js`, una expresión asíncrona que devuelve `{ok:boolean, fallos:string[]}`.

- [ ] **Paso 1: Escribir `tests/regresion.js`** con estas comprobaciones, cada una añadiendo un texto a `fallos` si no se cumple:
  - Las 7 rutas (`home, quienes-somos, paquetes, galeria, contacto, politicas, privacidad`) activan su `.view`.
  - `#pkgGrid [data-quote="todo"]` lleva a `#/contacto?paquete=todo` y `F('fPkg').value === 'todo'`.
  - Enviar el formulario vacío marca ≥ 8 `.field.invalid`; 100 invitados con `esencial` muestra `"El Paquete Esencial admite hasta 60 invitados. Elige un paquete mayor."`; con datos válidos y `celebracion`, `#success.show` existe.
  - El filtro `noche` muestra 3 `.g-item`; el lightbox abre en `"1 / 3"`, `lbNext` pasa a `"2 / 3"` y Escape lo cierra.
  - 150 en `qqGuests` cambia `qqPkg` a `todo`.
  - No hay `a` sin href ni con `href="#"`.
  - Las imágenes con `data-failed` tienen `naturalWidth > 0`.
  - Al final se ejecuta `location.reload()` para dejar el estado limpio.
- [ ] **Paso 2: Correrlo sobre el `index.html` actual.** Esperado: `{ok:true, fallos:[]}`. Esto fija el comportamiento de base.
- [ ] **Paso 3: Añadir prueba tipográfica que falla:** `getComputedStyle(document.querySelector('[data-view=home] h1')).fontFamily.includes('Fraunces')`. Esperado ahora: `false`.
- [ ] **Paso 4: Añadir Fraunces al `<link>` de Google Fonts y definir las clases de Interfaces** en el bloque de tokens. Aplicar `.t-serif` al `h1` de Home.
- [ ] **Paso 5: Correr la prueba del paso 3 y `tests/regresion.js`.** Esperado: `true` y `{ok:true}`.

### Tarea 2: Hero editorial de Home

**Archivos:** Modificar `index.html` (marcado del hero, CSS `.photo-grid` → `.hero-ed`, `renderHeroGrid()`)

**Interfaces:**
- Consume: `.t-serif`, `.kicker`, `.band-ice`, `.framed` (Tarea 1).
- Produce: `#heroGrid` contiene ahora: foto principal `button[data-photo="0"]` (62 % izquierdo, degradado `#1E293B` al 15–55 %), foto superpuesta `button.framed[data-photo="3"]` montada sobre el borde entre foto y panel, y el enlace "Mostrar todas las fotos" a `#/galeria`. El panel derecho (`.band-ice`) lleva el kicker "Salón de eventos", el `h1.t-serif` "Celebra con la <em>brisa</em> de las montañas", la meta (200 invitados · 40 parqueos · 4.97 reseñas, con números en Fraunces 600), una línea fina `#6C82BB` y el CTA "Reservar fecha →" (fondo `#1E293B`, a `#/contacto`). Debajo, una línea en cursiva "Chalatenango · desde 2019" sobre la foto.

- [ ] **Paso 1: Prueba que falla:** `document.querySelector('#heroGrid .framed[data-photo]') !== null`. Esperado: `false`.
- [ ] **Paso 2: Implementar el marcado y el CSS** según Interfaces. `renderHeroGrid(): void` sigue registrando el clic que abre `openLightbox(PHOTOS.map((_,i)=>i), idx)`.
- [ ] **Paso 3: Prueba de foco:** enfocar `#heroGrid .framed` con `.focus()` y comprobar que `getComputedStyle(el).outlineStyle !== 'none'` bajo `:focus-visible` (usar tecla Tab desde el CTA).
- [ ] **Paso 4: Correr pruebas 1 y 3 y `tests/regresion.js`.** Esperado: todo en verde.

### Tarea 3: Cuerpo de Home (resumen, paquetes, cifras, reseñas)

**Archivos:** Modificar `index.html` (secciones de Home bajo el hero; CSS asociado)

**Interfaces:**
- Consume: las clases de la Tarea 1. Se mantienen `#quickQuote`, `#miniPkgs` y `#reviews`.
- Produce:
  - Resumen y amenidades: título en serif "Un salón con vista a la sierra chalateca". Las amenidades pasan a una lista en dos columnas con divisores finos (sin tarjetas `.stat` iguales). La tarjeta de cotización queda igual en lógica, con borde superior `#6C82BB` de 4 px.
  - Paquetes (`.band-ice`): kicker "Paquetes", `h2.t-bold` "Elige tu <span>fiesta.</span>". `#miniPkgs` en fila; el popular con fondo `#6C82BB`.
  - Nueva banda de cifras (`.band-dark`): `h2.t-bold` "600+ fiestas <span>y contando.</span>" y 3 tarjetas translúcidas (200 invitados, 40 parqueos, 4.97 reseñas).
  - Reseñas: `h2.t-serif` "Lo que dicen <em>nuestros invitados</em>". Las citas en Fraunces cursiva 400.

- [ ] **Paso 1: Prueba que falla:** que exista `[data-view=home] .band-dark h2.t-bold` y que `#reviews h2` tenga la clase `t-serif`. Esperado: `false`.
- [ ] **Paso 2: Implementar** según Interfaces.
- [ ] **Paso 3: Correr la prueba y `tests/regresion.js`.** Esperado: verde.

### Tarea 4: Quienes Somos

**Archivos:** Modificar `index.html` (vista `quienes-somos`)

**Interfaces:**
- Produce: hero de página con `h1.t-serif` "Hospitalidad <em>chalateca</em> con vista a las montañas". La historia en dos columnas, con la imagen principal y una segunda imagen `.framed` superpuesta (fotos `about-story` y `about-team` vía `data-src`). Misión, visión y propuesta como columnas editoriales separadas por líneas finas verticales, no como tarjetas. Los tipos de evento quedan como fila de iconos. `.numbers` pasa a `.band-dark` con `h2.t-bold` "7 años <span>celebrando.</span>".

- [ ] **Paso 1: Prueba que falla:** que existan `[data-view=quienes-somos] .framed` y `[data-view=quienes-somos] .band-dark .t-bold`. Esperado: `false`.
- [ ] **Paso 2: Implementar.**
- [ ] **Paso 3: Correr la prueba y `tests/regresion.js`.** Esperado: verde.

### Tarea 5: Nuestros Paquetes

**Archivos:** Modificar `index.html` (vista `paquetes`, `renderPackages()`, CSS `.pkg`)

**Interfaces:**
- Produce: `h1.t-bold` "Paquetes para cada <span>celebración.</span>". Precios de las tarjetas en `.t-bold` de 48 px. Se mantienen los niveles: tier-1 `#C8F0FC`, tier-2 `#6C82BB` con la insignia "★ El más popular", tier-3 `#B7DBF4`. Cada tarjeta lleva un número grande decorativo de fondo (01/02/03) en Fraunces 300, con opacidad baja. La tabla comparativa y las FAQ quedan con un `h2.t-bold`. El botón `[data-quote]` no cambia.

- [ ] **Paso 1: Prueba que falla:** `document.querySelector('[data-view=paquetes] h1').classList.contains('t-bold')`. Esperado: `false`.
- [ ] **Paso 2: Implementar.**
- [ ] **Paso 3: Correr la prueba y `tests/regresion.js`.** Esperado: verde.

### Tarea 6: Galery, Contacto, legales y footer

**Archivos:** Modificar `index.html` (vistas `galeria`, `contacto`, `politicas`, `privacidad` y `footer`)

**Interfaces:**
- Produce:
  - Galery: `h1.t-serif` "Recorre <em>Brisas del Norte</em>". La cuadrícula pasa a mosaico: cada 5.º elemento ocupa 2 columnas con `grid-column: span 2`, desactivado a < 600 px.
  - Contacto: `h1.t-bold` "Reserva tu <span>fecha.</span>". El `h2` de confirmación usa `.t-bold`. La columna de información va sobre `.band-ice`.
  - Legales: `h1.t-serif`.
  - Footer: se añade arriba una franja de cierre con `h2.t-bold` "¿Listo para <span>celebrar?</span>" y el CTA a `#/contacto`. El `span` va en `#C8F0FC` sobre `#6C82BB`.
  - Se añade `scroll-margin-top: var(--header-h)` a los títulos de las vistas.

- [ ] **Paso 1: Prueba que falla:** que `[data-view=contacto] h1` tenga `t-bold`, `[data-view=galeria] h1` tenga `t-serif`, y que el footer contenga `.t-bold`. Esperado: `false`.
- [ ] **Paso 2: Implementar.**
- [ ] **Paso 3: Prueba del header:** tras hacer clic en `[data-quote="esencial"]`, `document.querySelector('#contact-title').getBoundingClientRect().top >= 0`.
- [ ] **Paso 4: Correr pruebas y `tests/regresion.js`.** Esperado: verde.

### Tarea 7: Verificación final responsive y de contraste

**Archivos:** ninguno nuevo; si algo falla, se corrige en `index.html`.

- [ ] **Paso 1: A 375 px** (`resize_window` mobile), en cada una de las 7 rutas: `document.documentElement.scrollWidth === innerWidth`. Esperado: `true` en las 7.
- [ ] **Paso 2: Contraste:** comprobar que todo `.t-bold span` sobre `.band-ice` tiene un `fontSize` computado ≥ 28 px y que, dentro de `.band-dark`, su color computado es `rgb(200, 240, 252)`.
- [ ] **Paso 3: Correr `tests/regresion.js` a 375 px y en escritorio.** Esperado: `{ok:true}` en ambos.
- [ ] **Paso 4: Capturas** de Home, Paquetes y Contacto en escritorio y móvil para mostrárselas al usuario.
