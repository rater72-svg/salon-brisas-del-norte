/* Si la intro no se ha visto en esta sesión, oculta la página hasta que el overlay aparezca */
try{ if(!sessionStorage.getItem('introVista') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  document.documentElement.classList.add('intro-on','intro-lock'); }catch(e){}
/* Seguro: si por un error la intro nunca aparece, no dejar la página oculta */
setTimeout(function(){ if(!document.getElementById('intro')) document.documentElement.classList.remove('intro-on','intro-lock'); }, 4000);
