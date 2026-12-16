# TarjetaPaquete

Tarjeta de precio de un paquete: `article.pkg` con `.tier-1` (Esencial, fondo `ice`), `.tier-2` (Celebración, fondo `slate`, el más popular) o `.tier-3` (Todo Incluido, fondo `pastel`), en una `.pkg-grid` de tres columnas.

Lo que pones, en este orden: `.badge` (solo el popular, "★ El más popular"), `.tag` (Íntimo / Mediano / Premium), `h3` con el nombre, descripción `.muted`, `.price.t-bold` con el monto y `<small>USD</small>`, `.specs` con invitados y horas, la lista `ul` con ícono check, y un `.btn.btn-primary.btn-block` "Cotizar este paquete".

- Usa los precios y capacidades exactos de la tabla de paquetes del libro de marca.
- Solo una tarjeta es la popular: en ella los checks y la insignia van en `gold` y el botón es dorado.
- En el sitio la tarjeta se inclina con el cursor, tiene un brillo que sigue al ratón y el popular un borde que gira; esta vista es estática.
