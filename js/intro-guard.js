try{ if(!sessionStorage.getItem('introVista') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  document.documentElement.classList.add('intro-on','intro-lock'); }catch(e){}
setTimeout(function(){ if(!document.getElementById('intro')) document.documentElement.classList.remove('intro-on','intro-lock'); }, 4000);
