# Calendario

Calendario de disponibilidad de Contacto, junto al formulario: muestra qué fechas ya están reservadas y, al tocar un día libre, lo pone en el campo Fecha del formulario.

Estados del día (`.cal-day`): libre (borde `pastel`), pasado `.is-past` (atenuado), reservado `.is-booked` (fondo #DCE3EE, borde #7D8CA3, tachado y deshabilitado), hoy `.is-today` (línea `gold` abajo) y elegido `.is-selected` (fondo `slate`, texto `white`). Debajo van el estado `.cal-status`, la leyenda `.cal-legend` y la nota `.cal-note`.

- Las fechas reservadas salen de la hoja «Fechas reservadas» del salón; nunca las escribas a mano en una pieza.
- La reservada se distingue por fondo, borde **y** tachado, no solo por color.
- La semana empieza en lunes. El mes se escribe en minúscula: «diciembre 2026».
- Los grises #DCE3EE y #7D8CA3 son del sitio y no tienen token propio; úsalos solo aquí.
- En Contacto no se muestran los botones «Reservar fecha»: el visitante ya está en el lugar donde se reserva.
