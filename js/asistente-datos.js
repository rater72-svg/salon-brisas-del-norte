/* =========================================================
   ASISTENTE: TEMAS Y RESPUESTAS
   Solo datos publicados en el sitio. Precios, capacidad y horas
   salen de PACKAGES (01-datos.js) para no desactualizarse.
   ========================================================= */
const ASIS_WA = 'https://wa.me/50378459210';
const ASIS_PKG_EN = { esencial: 'Essential Package', celebracion: 'Celebration Package', todo: 'All-Inclusive Package' };

const ASIS_DATOS = (() => {
  const nombre = (p, l) => l === 'en' ? ASIS_PKG_EN[p.id] : p.name;
  const item = (s, l) => (l === 'en' && typeof I18N !== 'undefined' && I18N.tx(s)) || s;
  const lista = (l, fn) => PACKAGES.map(p => '• ' + fn(p)).join('\n');
  const ir = (texto, href) => ({ texto, href });

  const ui = {
    es: {
      titulo: 'Asistente · Brisas del Norte', cerrar: 'Cerrar asistente', abrir: 'Abrir asistente de preguntas',
      saludo: '¡Hola! Soy el asistente del salón. Pregúntame sobre precios, capacidad, fechas o cómo reservar.',
      placeholder: 'Escribe tu pregunta…', enviar: 'Enviar', wa: 'Seguir por WhatsApp', tu: 'Tú', bot: 'Asistente',
      waTexto: 'Hola, quiero información sobre Salón Brisas del Norte', waPregunta: 'Hola, tengo una pregunta: ',
      iconos: ['i-cash', 'i-users', 'i-cal-check', 'i-cal', 'i-pin', 'i-truck'],
      sugerencias: ['¿Cuánto cuesta?', '¿Cuántos invitados caben?', '¿Cómo aparto mi fecha?', '¿Qué fechas hay libres?', '¿Puedo visitar el salón?', '¿Puedo traer mis proveedores?']
    },
    en: {
      titulo: 'Assistant · Brisas del Norte', cerrar: 'Close assistant', abrir: 'Open questions assistant',
      saludo: 'Hi! I’m the venue’s assistant. Ask me about prices, capacity, dates or how to book.',
      placeholder: 'Type your question…', enviar: 'Send', wa: 'Continue on WhatsApp', tu: 'You', bot: 'Assistant',
      waTexto: 'Hola, quiero información sobre Salón Brisas del Norte', waPregunta: 'Hola, tengo una pregunta: ',
      iconos: ['i-cash', 'i-users', 'i-cal-check', 'i-cal', 'i-pin', 'i-truck'],
      sugerencias: ['How much does it cost?', 'How many guests fit?', 'How do I book my date?', 'Which dates are free?', 'Can I visit the venue?', 'Can I bring my own vendors?']
    }
  };

  /* claves: frases sin tildes, en minúsculas. Cuantas más palabras tenga la frase encontrada, más pesa. */
  const temas = [
    { id: 'incluye',
      claves: { es: ['incluye', 'incluyen', 'incluido', 'que trae', 'servicios', 'menu', 'dj', 'mobiliario', 'sillas', 'mesas'],
                en: ['include', 'includes', 'included', 'what comes', 'services', 'menu', 'dj', 'furniture', 'chairs', 'tables'] },
      es: () => 'Cada paquete incluye:\n' + lista('es', p => `${p.name}: ${p.items.join(', ')}.`),
      en: () => 'Each package includes:\n' + lista('en', p => `${nombre(p, 'en')}: ${p.items.map(i => item(i, 'en')).join(', ')}.`),
      accion: { es: ir('Ver paquetes', '#/paquetes'), en: ir('See packages', '#/paquetes') } },
    { id: 'garantia',
      claves: { es: ['garantia', 'deposito de garantia', 'danos', 'dano', 'rompe'], en: ['security deposit', 'damage', 'damages', 'guarantee'] },
      es: () => 'Pedimos un depósito de garantía reembolsable de $100 USD. Te lo devolvemos dentro de los 5 días hábiles después del evento si no hay daños.',
      en: () => 'We ask for a refundable $100 USD security deposit. It’s returned within 5 business days after the event if there’s no damage.' },
    { id: 'horas',
      claves: { es: ['hora extra', 'horas extra', 'hora adicional', 'horas adicionales', 'mas tiempo', 'extender', 'alargar', 'cuantas horas', 'duracion', 'montaje', 'hasta que hora puede durar', 'hasta que hora dura', 'hasta que hora es la fiesta', 'hasta que hora es el evento', 'a que hora termina', 'a que hora hay que cerrar', 'a que hora cierra el salon', 'hora de cierre', 'hora de salida', 'durar la fiesta', 'dura la fiesta', 'termina el evento', 'termina la fiesta', 'terminar la fiesta', 'de la manana', 'madrugada', 'seguir hasta'],
                en: ['extra hour', 'extra hours', 'additional hour', 'more time', 'extend', 'how many hours', 'how long', 'setup', 'set up', 'how late', 'closing time', 'have to end', 'end time', 'party end', 'event end', 'midnight', 'in the morning'] },
      es: () => 'Duración por paquete: ' + PACKAGES.map(p => `${p.name.replace('Paquete ', '')} ${p.hours} h`).join(', ') + '. Cada hora adicional tiene un costo referencial de $60 USD, sujeto a disponibilidad. Además tienes 2 horas previas sin costo para el montaje de proveedores. Los eventos deben concluir a más tardar a la 1:00 a.m., conforme a la normativa municipal.',
      en: () => 'Length by package: ' + PACKAGES.map(p => `${nombre(p, 'en').replace(' Package', '')} ${p.hours} h`).join(', ') + '. Each extra hour costs about $60 USD, subject to availability. You also get 2 hours before the event at no cost for vendor setup. Events must end no later than 1:00 a.m., in line with municipal regulations.' },
    { id: 'cancelacion',
      claves: { es: ['cancelar', 'cancelo', 'cancelacion', 'reembolso', 'reembolsable', 'devuelven', 'devolucion', 'cambiar fecha', 'cambio de fecha', 'reprogramar', 'mover la fecha'],
                en: ['cancel', 'cancellation', 'refund', 'refundable', 'change date', 'change my date', 'reschedule', 'move my date'] },
      es: () => 'Puedes cambiar la fecha una vez sin costo con al menos 30 días de anticipación, según disponibilidad. Si cancelas con más de 60 días, te devolvemos el 50 % del anticipo; con menos de 60 días, el anticipo no es reembolsable.',
      en: () => 'You can change your date once at no cost with at least 30 days’ notice, subject to availability. If you cancel more than 60 days ahead, we refund 50% of the deposit; with less than 60 days, the deposit is non-refundable.',
      accion: { es: ir('Leer las políticas', '#/politicas'), en: ir('Read the policies', '#/politicas') } },
    { id: 'reglas',
      claves: { es: ['pirotecnia', 'cohetes', 'cohete', 'fuegos artificiales', 'fumar', 'fuman', 'cigarro', 'velas', 'confeti', 'prohibido', 'permitido'],
                en: ['fireworks', 'pyrotechnics', 'smoke', 'smoking', 'candles', 'confetti', 'allowed', 'forbidden'] },
      es: () => 'Dentro del salón no se permite pirotecnia, velas sin protector ni confeti metálico. No se fuma en áreas cerradas; hay un área para fumar en el jardín.',
      en: () => 'Fireworks, unprotected candles and metallic confetti aren’t allowed inside the venue. No smoking indoors; there’s a smoking area in the garden.' },
    { id: 'proveedores',
      claves: { es: ['proveedor', 'proveedores', 'mis proveedores', 'traer proveedores', 'catering', 'comida propia', 'propia comida', 'traer comida', 'traer mi comida', 'llevar comida', 'decoracion propia', 'traer decoracion', 'traer catering'],
                en: ['vendor', 'vendors', 'own vendors', 'catering', 'own food', 'bring food', 'bring my own food', 'bring catering', 'own decor', 'bring decor'] },
      es: () => 'Sí. En los paquetes Esencial y Celebración puedes traer catering y decoración propios. Tus proveedores deben registrarse con el coordinador al menos 5 días antes del evento.',
      en: () => 'Yes. With the Essential and Celebration packages you can bring your own catering and decor. Your vendors must register with our coordinator at least 5 days before the event.' },
    { id: 'disponibilidad',
      claves: { es: ['disponible', 'disponibilidad', 'libre', 'libres', 'ocupada', 'ocupado', 'calendario', 'que fechas', 'fecha disponible'],
                en: ['available', 'availability', 'free', 'calendar', 'which dates', 'open dates', 'booked'] },
      es: () => 'En Contacto hay un calendario de disponibilidad: las fechas en gris y tachadas ya están reservadas. Toca una fecha libre y pasa directo al formulario.',
      en: () => 'The Contact page has an availability calendar: dates in gray and crossed out are already booked. Tap a free date and it goes straight into the form.',
      accion: { es: ir('Ver calendario', '#/contacto'), en: ir('See calendar', '#/contacto') } },
    { id: 'parqueo',
      claves: { es: ['parqueo', 'parqueos', 'estacionamiento', 'parquear', 'carros', 'vehiculos'], en: ['parking', 'park', 'cars'] },
      es: () => 'Tenemos estacionamiento privado para 40 vehículos, vigilado durante el evento.',
      en: () => 'We have private parking for 40 vehicles, guarded during the event.' },
    { id: 'visita',
      claves: { es: ['visita', 'visitar', 'conocer', 'ver el salon', 'recorrido', 'horario', 'atienden', 'abren', 'oficina'],
                en: ['visit', 'tour', 'see the venue', 'opening hours', 'hours', 'open'] },
      es: () => 'Puedes visitarnos de lunes a sábado, de 8:00 a.m. a 6:00 p.m. (hora de El Salvador). Los domingos solo atendemos eventos programados. Agenda tu visita por WhatsApp al +503 7845-9210.',
      en: () => 'You can visit us Monday to Saturday, 8:00 a.m. to 6:00 p.m. (El Salvador time). On Sundays we only host scheduled events. Book your visit on WhatsApp at +503 7845-9210.',
      accion: { es: ir('Agendar por WhatsApp', ASIS_WA), en: ir('Book on WhatsApp', ASIS_WA) } },
    { id: 'ubicacion',
      claves: { es: ['donde', 'ubicacion', 'ubicados', 'direccion', 'llegar', 'mapa', 'quedan', 'queda'],
                en: ['where', 'location', 'located', 'address', 'directions', 'map', 'get there'] },
      es: () => 'Estamos en Barrio El Centro, 3ª Avenida Sur #14, Chalatenango, a 2 cuadras del Parque Central José Matías Delgado.',
      en: () => 'We’re at Barrio El Centro, 3ª Avenida Sur #14, Chalatenango, two blocks from Parque Central José Matías Delgado.',
      accion: { es: ir('Ver mapa en Contacto', '#/contacto'), en: ir('See map on Contact', '#/contacto') } },
    { id: 'pago',
      claves: { es: ['pago', 'pagos', 'pagar', 'transferencia', 'efectivo', 'tarjeta', 'saldo', 'forma de pago'],
                en: ['pay', 'payment', 'payments', 'transfer', 'cash', 'card', 'balance'] },
      es: () => 'Aceptamos transferencia bancaria, depósito y efectivo en nuestras oficinas. Con el anticipo del 30 % apartas la fecha, y el saldo se paga a más tardar 7 días antes del evento. Los precios están en dólares (USD).',
      en: () => 'We accept bank transfer, deposit and cash at our office. A 30% deposit secures your date, and the balance is due no later than 7 days before the event. Prices are in US dollars (USD).' },
    { id: 'eventos',
      claves: { es: ['boda', 'bodas', 'quince', 'quinceanera', 'graduacion', 'cumpleanos', 'corporativo', 'empresa', 'tipo de evento', 'que eventos'],
                en: ['wedding', 'weddings', 'quinceanera', 'graduation', 'birthday', 'corporate', 'company', 'what events'] },
      es: () => `Celebramos bodas, quince años, graduaciones, cumpleaños y eventos corporativos, para hasta ${MAX_INVITADOS} invitados.`,
      en: () => `We host weddings, quinceañeras, graduations, birthdays and corporate events, for up to ${MAX_INVITADOS} guests.`,
      accion: { es: ir('Ver paquetes', '#/paquetes'), en: ir('See packages', '#/paquetes') } },
    { id: 'reservar',
      claves: { es: ['apartar', 'aparto', 'aparta', 'reservar', 'reservo', 'reserva', 'separar', 'separo', 'anticipo', 'deposito', 'confirmar fecha', 'como reservo'],
                en: ['book', 'booking', 'reserve', 'reservation', 'deposit', 'secure my date', 'how do i book'] },
      es: () => 'Envía tu solicitud desde Contacto. Te confirmamos disponibilidad y cotización en menos de 24 horas hábiles, y la fecha queda reservada con un anticipo del 30 %.',
      en: () => 'Send your request from the Contact page. We’ll confirm availability and your quote within 24 business hours, and your date is secured with a 30% deposit.',
      accion: { es: ir('Solicitar cotización', '#/contacto'), en: ir('Request a quote', '#/contacto') } },
    { id: 'capacidad',
      claves: { es: ['capacidad', 'caben', 'cabe', 'cupo', 'aforo', 'maximo', 'cuantas personas', 'cuantos invitados'],
                en: ['capacity', 'fit', 'how many guests', 'how many people', 'maximum', 'max'] },
      es: () => `El salón recibe hasta ${MAX_INVITADOS} invitados. Por paquete: ` + PACKAGES.map(p => `${p.name.replace('Paquete ', '')} hasta ${p.guests}`).join(', ') + '.',
      en: () => `The venue hosts up to ${MAX_INVITADOS} guests. By package: ` + PACKAGES.map(p => `${nombre(p, 'en').replace(' Package', '')} up to ${p.guests}`).join(', ') + '.',
      accion: { es: ir('Ver paquetes', '#/paquetes'), en: ir('See packages', '#/paquetes') } },
    { id: 'precios',
      claves: { es: ['precio', 'precios', 'costo', 'cuesta', 'cuestan', 'cuanto sale', 'cuanto vale', 'cobran', 'cobra', 'tarifa', 'paquete', 'paquetes', 'cotizacion', 'cotizar'],
                en: ['price', 'prices', 'pricing', 'cost', 'how much', 'rate', 'rates', 'package', 'packages', 'quote'] },
      es: () => 'Estos son los paquetes:\n' + lista('es', p => `${p.name}: ${money(p.price)} USD · hasta ${p.guests} invitados · ${p.hours} horas`) + '\nLos precios son referenciales y pueden variar según fecha y temporada.',
      en: () => 'These are our packages:\n' + lista('en', p => `${nombre(p, 'en')}: ${money(p.price)} USD · up to ${p.guests} guests · ${p.hours} hours`) + '\nPrices are for reference and may vary by date and season.',
      accion: { es: ir('Ver paquetes', '#/paquetes'), en: ir('See packages', '#/paquetes') } },
    { id: 'contacto',
      claves: { es: ['telefono', 'llamar', 'numero', 'correo', 'email', 'whatsapp', 'contacto', 'hablar con alguien', 'asesor'],
                en: ['phone', 'call', 'number', 'email', 'whatsapp', 'contact', 'talk to someone', 'agent'] },
      es: () => 'WhatsApp: +503 7845-9210 · Teléfono: +503 2301-4890 · Correo: reservas@brisasdelnortesv.com',
      en: () => 'WhatsApp: +503 7845-9210 · Phone: +503 2301-4890 · Email: reservas@brisasdelnortesv.com',
      accion: { es: ir('Escribir por WhatsApp', ASIS_WA), en: ir('Message on WhatsApp', ASIS_WA) } },
    { id: 'saludo', bajo: true,
      claves: { es: ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'buenas noches'], en: ['hi', 'hello', 'hey', 'good morning', 'good afternoon'] },
      es: () => '¡Hola! ¿En qué te ayudo? Puedes preguntarme por precios, capacidad, fechas libres o cómo reservar.',
      en: () => 'Hi! How can I help? You can ask about prices, capacity, free dates or how to book.' },
    { id: 'gracias', bajo: true,
      claves: { es: ['gracias', 'muchas gracias', 'muy amable'], en: ['thanks', 'thank you'] },
      es: () => '¡Con gusto! Si quieres apartar tu fecha, te esperamos en Contacto.',
      en: () => 'You’re welcome! When you’re ready to book, head to the Contact page.',
      accion: { es: ir('Ir a Contacto', '#/contacto'), en: ir('Go to Contact', '#/contacto') } }
  ];

  function invitados(n, l){
    const t = tarifa('esencial', n);
    if (t.excede) return l === 'en'
      ? `Our maximum is ${MAX_INVITADOS} guests. For a larger group, message us on WhatsApp and we’ll look at options.`
      : `Nuestro máximo es de ${MAX_INVITADOS} invitados. Para un grupo más grande, escríbenos por WhatsApp y vemos opciones.`;
    const p = t.p, nom = nombre(p, l);
    if (t.pendiente) return l === 'en'
      ? `For ${n} guests the ${nom} fits, with Quote pending: its fixed price covers up to ${p.guests} guests, so we’ll send you a custom price.`
      : `Para ${n} invitados te corresponde el ${nom} con precio Pendiente de cotización: su precio fijo es hasta ${p.guests} invitados, así que te enviaremos un precio a la medida.`;
    return l === 'en'
      ? `For ${n} guests the ${nom} fits: ${money(p.price)} USD, ${p.hours} hours.`
      : `Para ${n} invitados te corresponde el ${nom}: ${money(p.price)} USD, ${p.hours} horas.`;
  }

  const nada = {
    es: q => ({ texto: 'No tengo esa respuesta, pero el equipo del salón te ayuda por WhatsApp.', accion: ir('Preguntar por WhatsApp', ASIS_WA + '?text=' + encodeURIComponent(ui.es.waPregunta + q)) }),
    en: q => ({ texto: 'I don’t have that answer, but the venue team can help you on WhatsApp.', accion: ir('Ask on WhatsApp', ASIS_WA + '?text=' + encodeURIComponent(ui.en.waPregunta + q)) })
  };

  return { ui, temas, invitados, nada, accionInvitados: { es: ir('Solicitar cotización', '#/contacto'), en: ir('Request a quote', '#/contacto') } };
})();
