/* =========================================================
   TARJETAS DE PAQUETES (Anime.js)
   - Entrada: las tarjetas giran y suben en cascada, los precios cuentan
     desde $0, las etiquetas y la lista de servicios aparecen escalonadas.
   - Inclinación 3D con brillo que sigue al cursor (solo con mouse).
   ========================================================= */
const PK = (() => {
  const grid = document.getElementById('pkgGrid');
  const on = typeof anime === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = () => matchMedia('(min-width: 1025px)').matches;   // el popular se agranda solo en escritorio
  let animating = false;
  if (on) grid.classList.add('pk-anim');

  function play(){
    const cards = [...grid.querySelectorAll('.pkg')];
    const items = grid.querySelectorAll('.pkg li'), specs = grid.querySelectorAll('.pkg .spec');
    anime.remove([...cards, ...items, ...specs]);
    anime.set([...cards, ...items, ...specs], { opacity: 0 });
    grid.classList.add('pk-in');
    animating = true;
    anime({ targets: cards, translateY: [90, 0], rotateX: [22, 0], opacity: [0, 1],
            scale: el => [.88, el.classList.contains('tier-2') && wide() ? 1.03 : 1],
            duration: 1300, delay: anime.stagger(170), easing: 'easeOutExpo',
            complete: () => { cards.forEach(c => { c.style.transform = ''; }); animating = false; } });
    anime({ targets: specs, scale: [.6, 1], opacity: [0, 1], duration: 650,
            delay: anime.stagger(80, { start: 450 }), easing: 'easeOutBack' });
    anime({ targets: items, translateX: [-16, 0], opacity: [0, 1], duration: 600,
            delay: anime.stagger(45, { start: 550 }), easing: 'easeOutQuad' });
    anime({ targets: grid.querySelectorAll('.pkg li svg'), scale: [0, 1], duration: 700,
            delay: anime.stagger(45, { start: 650 }), easing: 'easeOutBack' });
    grid.querySelectorAll('.pkg-amount').forEach((el, i) => {
      const o = { v: 0 };
      anime({ targets: o, v: +el.dataset.value, round: 1, duration: 1700, delay: 300 + i * 170,
              easing: 'easeOutExpo', update: () => { el.textContent = money(o.v); } });
    });
  }

  const io = on ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { io.unobserve(grid); play(); }
  }), { threshold: .15 }) : null;

  /* Cada visita a Nuestros Paquetes repite la entrada */
  function replay(route){
    if (!on || route !== 'paquetes') return;
    io.unobserve(grid);
    grid.classList.remove('pk-in');
    grid.querySelectorAll('.pkg-amount').forEach(el => { el.textContent = '$0'; });
    io.observe(grid);
  }

  /* Inclinación 3D + brillo */
  function tilt(e){
    if (e.pointerType !== 'mouse' || animating) return;
    const card = e.currentTarget, r = card.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
    const s = card.classList.contains('tier-2') && wide() ? 1.03 : 1;
    card.style.transition = 'transform .08s linear';
    card.style.transform = `perspective(1000px) rotateX(${(-ny * 10).toFixed(2)}deg) rotateY(${(nx * 12).toFixed(2)}deg) translateY(-8px) scale(${s})`;
    card.style.setProperty('--mx', ((nx + .5) * 100).toFixed(1) + '%');
    card.style.setProperty('--my', ((ny + .5) * 100).toFixed(1) + '%');
    card.style.setProperty('--tx', (-nx * 18).toFixed(1));
    card.style.setProperty('--ty', (-ny * 18).toFixed(1));
  }
  function untilt(e){
    const card = e.currentTarget;
    card.style.transition = '';
    card.style.transform = '';
    card.style.setProperty('--tx', 0); card.style.setProperty('--ty', 0);
  }
  function init(){
    if (!on) return;
    grid.querySelectorAll('.pkg').forEach(card => {
      card.addEventListener('pointermove', tilt);
      card.addEventListener('pointerleave', untilt);
    });
  }
  return { init, replay };
})();
