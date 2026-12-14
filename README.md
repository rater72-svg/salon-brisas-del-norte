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
  17-videos.css         Video de Inicio (ventana que se expande) y de Quiénes somos (arco)
  18-historias.css      Galería: historias de clientes (video vertical, collage polaroid, visor)
js/                   Lógica. Scripts clásicos que comparten el ámbito global: también se cargan en orden
  intro-guard.js        (en <head>) oculta la página hasta que aparece la intro
  01-datos.js           Paquetes, fotos (PHOTOS), categorías: aquí se editan precios y fotos
  02-router.js          Enrutador por hash y menú móvil
  03-home.js … 06-contacto.js   Lógica de cada página
  07-efectos.js         FX: revelados y parallax
  08-motion.js          MG: intro y montañas con Anime.js (CDN)
  09-tarjetas-paquetes.js  PK: animación de tarjetas
  10-videos.js          VID: reproduce los videos solo al verse, botón de pausa, efecto de scroll
  11-historias.js       HIS: historias de clientes (datos STORIES + visor tipo historias)
  12-main.js            Inicialización
assets/               Logo, favicon e imagen de la intro
  video/                Videos de Inicio y Quiénes somos (MP4 sin audio + portada .webp)
tests/                Pruebas que se corren en la consola del navegador con el sitio abierto
```

## Pruebas

Con el sitio servido (por ejemplo `python -m http.server 5520`), en la consola del navegador:

```js
await eval(await (await fetch('/tests/regresion.js?' + Date.now())).text())
```

Cada prueba devuelve `{ ok, fallos }`. `regresion.js`, `logo.js` y `motion.js` recargan la página: córrelas de una en una.

## Créditos

Los videos de `assets/video/` son clips de stock de [Mixkit](https://mixkit.co) (Mixkit Stock Video Free License), recodificados para web:

- `fiesta-gala.mp4` — "Gala party seen from above a table"
- `montanas.mp4` — "Lush Green Mountains Under Cloudy Skies"
- `historia-boda.mp4` — "Newlyweds walking through a garden" (recortado en vertical 3:4)
- `historia-cumpleanos.mp4` — "Party between friends dancing and having fun"
- `historia-corporativo.mp4` — "A group of businessmen in a conference room"
- `historia-graduacion.mp4` — "Graduates take selfie and toast with champagne"

Para usar videos propios del salón, reemplaza esos archivos con el mismo nombre (y su portada `-poster.webp`).

**Historias de clientes (Galería):** los nombres y reseñas de `js/11-historias.js` son **ilustrativos** y la página lo indica. Antes de publicar, cámbialos por testimonios reales (con permiso del cliente) y quita la nota `.st-note` de `index.html`.
