try{ if(!sessionStorage.getItem('introVista') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  document.documentElement.classList.add('intro-on','intro-lock'); }catch(e){}
setTimeout(function(){ if(!document.getElementById('intro')) document.documentElement.classList.remove('intro-on','intro-lock'); }, 4000);
try{ var idioma = localStorage.getItem('idioma');
  if (idioma === 'en' || (!idioma && /^en\b/i.test(navigator.language || ''))) document.documentElement.classList.add('i18n-pendiente'); }catch(e){}
setTimeout(function(){ document.documentElement.classList.remove('i18n-pendiente'); }, 3000);
