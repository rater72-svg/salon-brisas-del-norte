# Salón Brisas del Norte — sitio web

Sitio estático de una sola página (navegación por `#/ruta`) para el Salón Brisas del Norte, Chalatenango, El Salvador.
No necesita compilación: basta con abrir `index.html` o servir la carpeta con cualquier servidor estático.

## Estructura

```
index.html            Solo el HTML: encabezado, vistas (Inicio, Quiénes somos, Paquetes, Galería, Contacto, legales) y pie
css/                  Estilos, uno por sección. Se cargan en orden numérico: la cascada depende de ese orden
  01-tokens.css         Paleta y variables (colores, radios, sombras)
  02-base.css … 11-footer.css   Base, encabezado, vistas y cada página
  12-responsive.css     Ajustes para tablet y móvil
  13-efectos.css        Revelados al hacer scroll, parallax
  14-motion.css         Intro animada y montañas SVG
  15-tarjetas-paquetes.css
  16-collages.css       Portada, Momentos, Quiénes somos y galería bento
js/                   Lógica. Scripts clásicos que comparten el ámbito global: también se cargan en orden
  intro-guard.js        (en <head>) oculta la página hasta que aparece la intro
  01-datos.js           Paquetes, fotos (PHOTOS), categorías: aquí se editan precios y fotos
  02-router.js          Enrutador por hash y menú móvil
  03-home.js … 06-contacto.js   Lógica de cada página
  07-efectos.js         FX: revelados y parallax
  08-motion.js          MG: intro y montañas con Anime.js (CDN)
  09-tarjetas-paquetes.js  PK: animación de tarjetas
  10-main.js            Inicialización
assets/               Logo, favicon e imagen de la intro
tests/                Pruebas que se corren en la consola del navegador con el sitio abierto
docs/                 Diseño y planes de trabajo
```

## Pruebas

Con el sitio servido (por ejemplo `python -m http.server 5520`), en la consola del navegador:

```js
await eval(await (await fetch('/tests/regresion.js?' + Date.now())).text())
```

Cada prueba devuelve `{ ok, fallos }`. `regresion.js`, `logo.js` y `motion.js` recargan la página: córrelas de una en una.
