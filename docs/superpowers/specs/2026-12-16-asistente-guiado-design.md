# Asistente guiado (sin IA) en el botón flotante

## Intención
Que quien visita el sitio resuelva sus dudas frecuentes sin salir de la página, y que lo que el asistente no sepa siga llegando al salón por WhatsApp. Gratis, sin cuentas nuevas y sin inventar nada.

## Enfoques considerados
1. **Asistente guiado con respuestas escritas (elegido).** Preguntas sugeridas + búsqueda por palabras clave sobre datos ya publicados. Gratis, preciso, bilingüe; solo responde lo previsto.
2. Chatbot con IA (Claude) vía Apps Script. Entiende cualquier pregunta, pero requiere cuenta de pago de la API, costo por mensaje y vigilancia de lo que responde.
3. Widget de terceros. Rápido, pero trae diseño y cookies ajenas y suele ser de pago.

## Lo que ve el visitante
- El botón redondo de la esquina (hoy abre WhatsApp) abre un panel «Asistente · Brisas del Norte». Sin JavaScript sigue siendo el enlace a WhatsApp.
- Panel: saludo, seis preguntas sugeridas, campo «Escribe tu pregunta», y «Seguir por WhatsApp» siempre visible.
- Respuestas cortas; cuando sirve, un botón a la parte del sitio indicada (Ver paquetes, Ver calendario, Solicitar cotización, Leer políticas, WhatsApp).
- En celular el panel ocupa el ancho de la pantalla. Se cierra con ✕, Esc o tocando el botón otra vez; el foco vuelve al botón.

## Qué responde
Solo datos publicados en el sitio: apartar fecha y anticipo 30 %; precios e inclusiones de cada paquete; capacidad 200 y por paquete; parqueo 40 vehículos; duración por paquete, hora extra $60, 2 h de montaje sin costo; proveedores propios (como dicen las preguntas frecuentes: Esencial y Celebración, registrarse 5 días antes); visitas y horario; ubicación; formas de pago y saldo 7 días antes; cambios y cancelaciones; depósito de garantía $100; pirotecnia, velas, confeti y fumar; disponibilidad (lleva al calendario); tipos de evento; teléfonos y correo; saludo y gracias.
- Si la pregunta trae un número de invitados, responde con el paquete que corresponde según la regla de «Pendiente de cotización» (`tarifa('esencial', n)`), o que el máximo es 200.
- Si no reconoce la pregunta, lo dice y ofrece WhatsApp con la pregunta ya escrita.

## Reglas
- Precios, capacidades y horas salen de `PACKAGES`: si cambian ahí, cambia el asistente.
- Responde en el idioma del botón ES | EN, con textos escritos para cada idioma; entiende preguntas en ambos idiomas. Al cambiar de idioma, la conversación vuelve a empezar en el idioma nuevo.
- No envía ni guarda nada; el texto del visitante se muestra como texto, nunca como HTML.
- Oculto durante la intro (ya lo hace la regla de la intro); sin animación con «reducir movimiento».

## Fuera de alcance
IA, guardar conversaciones, estadísticas, horario «abierto ahora» dentro del chat.
