/* =========================================================
   INICIALIZACIÓN
   ========================================================= */
document.querySelectorAll('img[data-src]').forEach(img => img.src = NAMED[img.dataset.src]);
renderHeroGrid(); renderMoments(); renderMiniPkgs(); initQuickQuote(); renderPackages();
renderFilters(); renderGallery(); initContact(); openStatus();
FX.init(); MG.init(); PK.init(); VID.init(); HIS.init(); CAL.init();
I18N.init();
if (!location.hash) history.replaceState(null, '', '#/home');
router();
