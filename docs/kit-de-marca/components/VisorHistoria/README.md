# VisorHistoria

Visor a pantalla completa de una historia de cliente (`.story-viewer` con `.sv-card`). Fondo `ink` al 95 %; tarjeta 3:4 de radio 22px (en móvil ocupa toda la pantalla).

- **Segmentos** arriba (`.sv-seg`): uno por parte de la historia, primero el video y luego cada foto. Completos en blanco, el actual se llena, los siguientes al 35 %.
- **Encabezado**: avatar redondo con borde `gold`, nombre en 800, "Evento · fecha" en `pastel`, y los botones pausar y cerrar.
- **Pie**: en el video, la reseña en Fraunces cursiva y "invitados · paquete" en `gold`. En cada foto, su título en negrita y la descripción en `gold`.
- **Uso**: el video dura hasta 12 s y cada foto 5 s, con un zoom lento. Se navega tocando izquierda o derecha, o con las flechas. Mantener presionado o el botón pausan, y Escape cierra. Al terminar una historia pasa a la siguiente con un giro 3D.
- Con "reducir movimiento" no hay zoom ni giro, pero sí avance automático, porque el visitante abrió la historia a propósito y puede pausarla.
