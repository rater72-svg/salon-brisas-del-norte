# Efectos suaves al hacer scroll

**Por qué:** hoy solo títulos, fotos y franjas de montaña se animan; textos, listas, tarjetas y cifras aparecen de golpe.

**Qué (aprobado por el usuario, «suave, como propones»):**
1. Cifras que cuentan desde 0 (`.nums b` en Inicio y Quiénes somos), conservando sufijo («600+») y decimales («4.97»).
2. Listas que entran una tras otra: «El espacio», instalaciones, «Ideal para», pasos de «Cómo reservar», estándares, tipos de evento, preguntas frecuentes.
3. Tarjetas que suben: paquetes de Inicio, reseñas, Misión/Visión/Propuesta, tarjetas de Contacto, cifras.
4. Párrafos de introducción junto a los títulos (`.split-head p.muted`, `.lead`).

**Reglas:** menos de 1 s; subida corta (18 px) + desvanecido, con retraso escalonado (máx. ~0.5 s); solo transform/opacity, sin mover el diseño; se repite al volver a abrir la página (igual que los títulos); nada con «reducir movimiento» ni sin IntersectionObserver; el formulario de Contacto no se anima; las clases temporales se quitan al terminar para no pisar los efectos de hover existentes; las cifras no pasan por la traducción (`data-i18n-skip`), siempre terminan en el texto original.

**Enfoques:** (a) marcar en JS por selectores dentro de FX — elegido: el HTML no cambia y sirve para tarjetas generadas por JS; (b) atributos en el HTML — más ruido; (c) anime.js — innecesario para un desvanecido.
