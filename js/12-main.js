/* =========================================================
   INICIALIZACIÓN
   ========================================================= */
document.querySelectorAll('img[data-src]').forEach(img => img.src = NAMED[img.dataset.src]);
renderHeroGrid(); renderMoments(); initReviews(); renderMiniPkgs(); renderPackages();
renderFilters(); GAL.init(); renderGallery(); initContact(); openStatus();
FX.init(); MG.init(); PK.init(); VID.init(); HIS.init(); CAL.init();
try { ASIS.init(); } catch (e) { console.error(e); }
try { I18N.init(); } catch (e) { console.error(e); document.documentElement.classList.remove('i18n-pendiente'); }
if (!location.hash) history.replaceState(null, '', '#/home');
router();
