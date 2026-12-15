/* =========================================================
   IDIOMA · INGLÉS
   ========================================================= */
const I18N_EN = {
  meta: 'Salón Brisas del Norte: event venue with mountain views in Chalatenango, El Salvador. Weddings, quinceañeras, graduations and corporate events.',
  text: {
    'Inicio': 'Home',
    'Quiénes somos': 'About us',
    'Paquetes': 'Packages',
    'Galería': 'Gallery',
    'Contacto': 'Contact',
    'Políticas de Reserva y Uso': 'Booking and Use Policies',
    'Política de Privacidad': 'Privacy Policy',
    'Boda': 'Wedding',
    'Quince años': 'Quinceañera',
    'Evento corporativo': 'Corporate event',
    'Graduación': 'Graduation',
    'Reunión familiar': 'Family gathering',
    'Otro': 'Other'
  },
  html: {},
  titles: {},
  patterns: [
    [/^(.+) · Salón Brisas del Norte$/, (m, tx) => { const t = tx(m[1]); return t == null ? null : t + ' · Salón Brisas del Norte'; }]
  ]
};
