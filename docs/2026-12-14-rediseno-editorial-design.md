# Rediseño visual: Editorial elegante + títulos gruesos (Salón Brisas del Norte)

## Intención
El sitio actual (`index.html`) funciona, pero se ve plano y genérico: fondo blanco, tarjetas iguales, una sola tipografía. El objetivo es darle carácter propio sin perder nada de lo que ya funciona.

## Decisiones del usuario
- Base visual **A · Editorial elegante**: títulos en serif fina (Fraunces), fotos superpuestas con marco blanco, mucho espacio en blanco, líneas finas, *kickers* en mayúsculas espaciadas.
- Títulos **alternados por sección** (opción 1): serif en lo emotivo; tipografía gruesa y compacta de la dirección C (Plus Jakarta Sans 800, tracking negativo, una palabra en `#6C82BB` o `#C8F0FC` sobre fondo oscuro) en lo de datos y acción.

## Propuestas mías aprobadas
- **Serif:** hero de Home, Quienes Somos (historia, misión/visión, estándares), Galery, reseñas, páginas legales.
- **Gruesa:** Nuestros Paquetes, cifras, Contacto, confirmación del formulario, CTA de cierre.
- La misma lógica en todas las vistas.
- Romper el blanco plano con bloques de color de la paleta (panel `#C8F0FC` como en el mockup, sección de cifras en `#6C82BB`), composiciones asimétricas y fotos superpuestas.

## Restricciones (no cambian)
- Paleta exclusiva: `#C8F0FC`, `#B7DBF4`, `#9AB8DC`, `#84A2CF`, `#6C82BB` + blanco y `#1E293B` (y neutros oscuros).
- Un solo archivo HTML/CSS/JS vanilla; responsive móvil/tablet/escritorio.
- Se conserva toda la funcionalidad verificada: enrutamiento SPA por hash, menú hamburguesa, cotizador rápido, "Cotizar este paquete" con preselección, formulario con validación y resumen, galería con filtros + lightbox, páginas de Políticas y Privacidad, footer `#6C82BB`, cero enlaces muertos.
- Datos del negocio idénticos.

## Enfoques considerados
1. **Rediseñar el archivo actual (elegido):** reescribir CSS y el marcado visual de cada sección, conservando el JS y los IDs de los que depende. Menor riesgo; la lógica ya está probada.
2. Reescribir desde cero: descartado; habría que reimplementar y volver a probar todo sin ganancia visual.
3. Solo cambiar colores/tipografías: descartado; lo plano viene de la composición, no solo de la letra.

## Queda a criterio del implementador
Detalles de espaciado, animaciones sutiles, cómo se adapta cada composición asimétrica a móvil, y qué foto va en cada bloque.
