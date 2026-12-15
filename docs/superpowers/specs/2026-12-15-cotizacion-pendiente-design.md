# Cotización pendiente por invitados — diseño corto

**Intención:** cuando los invitados no caben en el paquete elegido, el cliente no paga de golpe el paquete siguiente: queda «Pendiente de cotización» y el salón le manda un precio a la medida. A partir de cierto número, el paquete cambia solo al siguiente.

**Regla (por paquete elegido):**
| Paquete | Precio normal | Pendiente de cotización | Cambia solo a |
|---|---|---|---|
| Esencial | hasta 60 ($350) | 61–99 | Celebración desde 100 |
| Celebración | hasta 120 ($650) | 121–160 | Todo Incluido desde 161 |
| Todo Incluido | hasta 200 ($1,150) | — | más de 200 no se admite |
El cambio puede saltar dos niveles (Esencial con 170 → Todo Incluido). Bajar invitados no baja de paquete.

**Dónde:** cotización rápida (Inicio) y formulario de Contacto, con la misma regla definida una vez en los datos de los paquetes (`cotizarHasta`) y una función `tarifa(id, invitados)`.
- Cotización rápida: en pendiente, precio, anticipo y total dicen «Pendiente de cotización» con la nota «Con N invitados te enviaremos una cotización a la medida.»; al cambiar, aviso «Con N invitados te corresponde el Paquete X.».
- Formulario: ya no bloquea dentro de los rangos; nota bajo invitados; éxito muestra «Paquete X · Pendiente de cotización». Más de 200 sigue bloqueado.
- Al salón: paquete «Paquete X — Pendiente de cotización (N invitados; precio base $Y USD)»; el WhatsApp dice «pendiente de cotización». El script de Google no cambia.
- Inglés: «Quote pending»; lo enviado sigue en español.

**Enfoques:** regla única en los datos (elegido) frente a programarla por separado en cada pantalla (se desincroniza).

**Pruebas:** bordes 60, 61, 99, 100, 120, 121, 160, 161, 200, 201 en la función y en ambas pantallas; lo enviado en ES y EN; cobertura de traducción.
