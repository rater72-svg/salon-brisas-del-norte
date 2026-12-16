# AsistenteChat

Asistente de preguntas frecuentes que abre el botón redondo de la esquina (ícono de chat): responde dudas comunes con datos ya publicados y deja siempre a la vista «Seguir por WhatsApp». No usa IA ni servidor.

Partes: botón `.fab-wa` (sin JavaScript sigue siendo el enlace a WhatsApp), panel `.asis` con cabecera `slate`, registro `.asis-log` (mensajes del asistente `.asis-bot` en `ice`, del visitante `.asis-yo` en `slate`), botón de acción `.asis-accion` bajo la respuesta, sugerencias `.asis-chips`, campo `.asis-form` y enlace `.asis-wa`.

- Respuestas cortas, en segunda persona, con un solo botón de acción cuando ayuda (Ver paquetes, Ver calendario, Solicitar cotización, Leer las políticas, WhatsApp).
- Solo datos del sitio. Si no sabe, lo dice: «No tengo esa respuesta, pero el equipo del salón te ayuda por WhatsApp.» Nunca dice «sí» a algo que el sitio no confirma.
- Precios, capacidades y horas salen de los datos de los paquetes; no se escriben a mano.
- Con un número de invitados aplica la regla de «Pendiente de cotización».
- Seis sugerencias al abrir; después de la primera pregunta pasan a una fila deslizable. En pantallas bajas se ocultan.
- Textos escritos aparte para inglés (Assistant, Continue on WhatsApp). El mensaje que llega por WhatsApp sigue en español.
- No guarda conversaciones; al recargar empieza de nuevo.
