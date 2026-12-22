/* =========================================================
   DATOS DEL NEGOCIO
   ========================================================= */
const todaySV = () => new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10);
const CONTACT = { endpoint: 'https://script.google.com/macros/s/AKfycbyOpLHx1N70scqZv0pH99kOeEP14GiRDNUUyEkbcLM9KmjC8pu-GgknO6p0dGlYXtyjHg/exec' };

const PACKAGES = [
  { id:'esencial', name:'Paquete Esencial', price:385, guests:60, cotizarHasta:99, hours:4, tier:'tier-1', tag:'Íntimo',
    desc:'Para reuniones familiares, cumpleaños y celebraciones pequeñas.',
    items:['Salón climatizado por 4 horas','Mesas y sillas Tiffany con mantelería blanca','Sistema de audio profesional','Decoración básica (mantelería blanca)','Alimentos no incluidos: puedes traer los tuyos','Limpieza antes y después del evento'] },
  { id:'celebracion', name:'Paquete Celebración', price:1180, guests:120, cotizarHasta:160, hours:6, tier:'tier-2', tag:'Mediano', popular:true,
    desc:'El equilibrio perfecto para quince años, graduaciones y bodas medianas.',
    items:['Salón climatizado + jardín panorámico por 6 horas','Mobiliario Tiffany completo y mantelería a elección','Sistema de audio profesional','Decoración personalizable: centros de mesa y paleta de colores','Bocadillos para 120 invitados','Coordinador de evento y limpieza'] },
  { id:'todo', name:'Paquete Todo Incluido', price:2950, guests:200, cotizarHasta:200, hours:8, tier:'tier-3', tag:'Premium',
    desc:'Sin preocupaciones: menú, decoración y entretenimiento incluidos.',
    items:['Uso exclusivo de todas las instalaciones por 8 horas','Mobiliario Tiffany completo y sala lounge','DJ profesional e iluminación escénica','Decoración temática personalizada integral','Menú de 3 tiempos, bebidas y pastel o postres','Coordinador dedicado y equipo de meseros'] }
];
const pkgById = id => PACKAGES.find(p => p.id === id);
const MAX_INVITADOS = 200;
function tarifa(id, invitados){
  const pedido = pkgById(id), g = Number(invitados);
  if (!pedido || !Number.isInteger(g) || g < 1 || g > MAX_INVITADOS) return { excede: g > MAX_INVITADOS, p: pedido, pendiente: false, cambio: false };
  let p = pedido;
  while (g > p.cotizarHasta && PACKAGES.indexOf(p) < PACKAGES.length - 1) p = PACKAGES[PACKAGES.indexOf(p) + 1];
  return { excede: false, p, pendiente: g > p.guests, cambio: p !== pedido };
}
const money = n => '$' + n.toLocaleString('en-US');

/* Fotografías */
const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=75`;
const PHOTOS = [
  { src:U('photo-1519167758481-83f550bb49b3'), cat:'salon',  title:'Salón principal montado para gala', desc:'Mesas redondas con mantelería fina y capacidad para 200 invitados.' },
  { src:U('photo-1464366400600-7168b8af9bc3'), cat:'deco',   title:'Mesa de novios', desc:'Montaje floral en tonos claros para una boda de primavera.' },
  { src:U('photo-1478146896981-b80fe463b330'), cat:'deco',   title:'Detalles de centro de mesa', desc:'Centros de mesa con flores naturales y cristalería.' },
  { src:U('photo-1506744038136-46273834b3fb'), cat:'exterior',title:'Vista a las montañas', desc:'El paisaje chalateco que rodea nuestro jardín panorámico.' },
  { src:U('photo-1492684223066-81342ee5ff30'), cat:'noche',  title:'Pista de baile iluminada', desc:'Iluminación escénica y audio profesional para la fiesta.' },
  { src:U('photo-1511795409834-ef04bbd61622'), cat:'salon',  title:'Recepción con sillas Tiffany', desc:'Mobiliario tipo Tiffany incluido en todos los paquetes.' },
  { src:U('photo-1469371670807-013ccf25f16a'), cat:'exterior',title:'Ceremonia en el jardín', desc:'Montaje de ceremonia civil al aire libre al atardecer.' },
  { src:U('photo-1530103862676-de8c9debad1d'), cat:'deco',   title:'Decoración de quince años', desc:'Arco de globos y mesa de postres temática.' },
  { src:U('photo-1470229722913-7c0e2dbbafd3'), cat:'noche',  title:'Show en vivo', desc:'Escenario para bandas y DJ en eventos nocturnos.' },
  { src:U('photo-1519225421980-715cb0215aed'), cat:'salon',  title:'Salón para ceremonia', desc:'Pasillo central y sillas alineadas para ceremonia interior.' },
  { src:U('photo-1464822759023-fed622ff2c3b'), cat:'exterior',title:'Atardecer en la sierra', desc:'Las montañas del norte vistas desde la terraza.' },
  { src:U('photo-1533174072545-7a4b6ad7a6c3'), cat:'noche',  title:'Celebración nocturna', desc:'Luces cálidas y ambiente festivo bajo las estrellas.' },
  { src:U('photo-1510076857177-7470076d4098'), cat:'salon',  title:'Salón con techo de luces', desc:'Cortinas de luz cálida y montaje de banquete para bodas.' },
  { src:U('photo-1587271407850-8d438ca9fdf2'), cat:'salon',  title:'Montaje de gala con candelabro', desc:'Escenario floral y mesas para una recepción formal.' },
  { src:U('photo-1561912774-79769a0a0a7a'),    cat:'salon',  title:'Banquete listo para recibir', desc:'Mesas vestidas con mantelería blanca y cristalería.' },
  { src:U('photo-1540575467063-178a50c2df87'), cat:'salon',  title:'Evento corporativo', desc:'Auditorio para conferencias y presentaciones de empresa.' },
  { src:U('photo-1523438885200-e635ba2c371e'), cat:'deco',   title:'Pérgola floral para ceremonia', desc:'Arco con rosas y follaje para el momento del sí.' },
  { src:U('photo-1522413452208-996ff3f3e740'), cat:'deco',   title:'Mesa con camino de follaje', desc:'Vajilla, cubiertos dorados y eucalipto natural.' },
  { src:U('photo-1486427944299-d1955d23e34d'), cat:'deco',   title:'Mesa de cupcakes', desc:'Postres decorados con los colores de cada celebración.' },
  { src:U('photo-1472653431158-6364773b2a56'), cat:'exterior',title:'Fiesta bajo carpa', desc:'Toldo blanco para eventos al aire libre en el jardín.' },
  { src:U('photo-1470770841072-f978cf4d019e'), cat:'exterior',title:'Lago entre montañas', desc:'Paisajes del norte que inspiran nuestras celebraciones.' },
  { src:U('photo-1519681393784-d120267933ba'), cat:'exterior',title:'Noche estrellada en la sierra', desc:'Cielos despejados para fotografías nocturnas inolvidables.' },
  { src:U('photo-1527529482837-4698179dc6ce'), cat:'noche',  title:'Brindis con luces colgantes', desc:'Guirnaldas de luz cálida para cenas al aire libre.' },
  { src:U('photo-1496337589254-7e19d01cec44'), cat:'noche',  title:'DJ en cabina', desc:'Música y efectos de luz para que nadie deje de bailar.' },
  { src:U('photo-1505236858219-8359eb29e329'), cat:'noche',  title:'Lluvia de confeti', desc:'El momento cumbre de la fiesta con cañones de confeti.' }
];
const CATS = [
  { id:'all', label:'Todos' }, { id:'salon', label:'Salón Principal' }, { id:'deco', label:'Decoración y Montajes' },
  { id:'exterior', label:'Área Exterior' }, { id:'noche', label:'Eventos Nocturnos' }
];
const catLabel = id => CATS.find(c => c.id === id).label;
const NAMED = { 'about-hero':U('photo-1464822759023-fed622ff2c3b'), 'about-story':PHOTOS[0].src, 'about-team':PHOTOS[5].src, 'about-garden':PHOTOS[6].src,
  'pkg-hero':PHOTOS[12].src, 'gal-hero':PHOTOS[11].src, 'contact-hero':PHOTOS[6].src,
  'rev-boda':PHOTOS[6].src, 'rev-quince':PHOTOS[7].src, 'rev-empresa':PHOTOS[15].src };

/* Placeholder */
function placeholder(label){
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#ADD0FF'/><stop offset='1' stop-color='#003E8F'/></linearGradient></defs><rect width='800' height='600' fill='url(#g)'/><path d='M0 480 L220 260 L360 400 L470 300 L800 520 L800 600 L0 600Z' fill='#003E8F' opacity='.55'/><text x='400' y='120' text-anchor='middle' font-family='sans-serif' font-size='34' font-weight='700' fill='#14243A'>${label||'Brisas del Norte'}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName === 'IMG' && !img.dataset.failed){ img.dataset.failed = '1'; img.src = placeholder(img.alt); }
}, true);
