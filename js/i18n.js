/* =========================================================
   IDIOMA
   ========================================================= */
const I18N = (() => {
  const ATTRS = ['placeholder', 'aria-label', 'alt', 'title'];
  const TITULOS = 'h1.t-serif, h2.t-serif, h1.t-bold, h2.t-bold';
  const SALTAR = '[data-i18n-skip], script, style, textarea, input, select option[data-i18n-skip], [data-i18n-html], .fx-title';
  const norm = s => s.replace(/\s+/g, ' ').trim();
  let actual = 'es', obs = null, ocupado = false;
  const textos = new Map(), atributos = new Map(), htmls = new Map();
  let metaOriginal = null;

  function tx(es){
    const k = norm(String(es || ''));
    if (!k || typeof I18N_EN === 'undefined') return null;
    if (Object.prototype.hasOwnProperty.call(I18N_EN.text, k)) return I18N_EN.text[k];
    for (const [re, fn] of I18N_EN.patterns){ const m = k.match(re); if (m){ const r = fn(m, tx); if (r != null) return r; } }
    return null;
  }

  const saltar = el => !el || el.closest(SALTAR) || el.closest('.lang-toggle');

  function traducirTexto(n){
    if (!n.parentElement || n.parentElement.closest('title') === null && saltar(n.parentElement)) return;
    const v = n.nodeValue, m = v.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m[2]) return;
    const en = tx(m[2]);
    if (en == null) return;
    textos.set(n, v);
    n.nodeValue = m[1] + en + m[3];
  }
  function traducirAtributos(el){
    if (el.closest('[data-i18n-skip], .lang-toggle')) return;
    ATTRS.forEach(a => {
      if (!el.hasAttribute(a)) return;
      const en = tx(el.getAttribute(a));
      if (en == null) return;
      const prev = atributos.get(el) || {};
      if (!(a in prev)) prev[a] = el.getAttribute(a);
      atributos.set(el, prev);
      el.setAttribute(a, en);
    });
  }
  function traducirHtml(el){
    if (htmls.has(el)) return;
    const clave = el.dataset.i18nHtml, en = clave && I18N_EN.html[clave];
    if (en == null) return;
    htmls.set(el, el.innerHTML);
    el.innerHTML = en;
  }
  function traducirTitulo(el){
    if (htmls.has(el)) return;
    const es = norm(el.textContent), en = I18N_EN.titles[es] != null ? I18N_EN.titles[es] : tx(es);
    if (en == null) return;
    htmls.set(el, el.innerHTML);
    el.innerHTML = en;
    FX.splitTitle(el);
  }
  function recorrer(raiz){
    if (raiz.nodeType === 3){ traducirTexto(raiz); return; }
    if (raiz.nodeType !== 1) return;
    if (raiz.closest && raiz.closest('[data-i18n-skip], .lang-toggle')) return;
    const els = [raiz, ...raiz.querySelectorAll('*')];
    els.forEach(el => {
      if (el.matches('[data-i18n-html]') && !el.closest('[data-i18n-skip]')) traducirHtml(el);
      else if (el.matches('.fx-title') && el.matches(TITULOS)) traducirTitulo(el);
      traducirAtributos(el);
    });
    const tw = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    const nodos = []; while (tw.nextNode()) nodos.push(tw.currentNode);
    nodos.forEach(traducirTexto);
  }

  function conCambios(fn){
    ocupado = true;
    try { fn(); } finally { if (obs) obs.takeRecords(); ocupado = false; }
  }
  function observar(){
    obs = new MutationObserver(lista => {
      if (ocupado || actual !== 'en') return;
      conCambios(() => lista.forEach(r => {
        if (r.type === 'childList') r.addedNodes.forEach(recorrer);
        else if (r.type === 'characterData') { textos.delete(r.target); traducirTexto(r.target); }
        else if (r.type === 'attributes') {
          const prev = atributos.get(r.target);
          if (prev) delete prev[r.attributeName];
          traducirAtributos(r.target);
        }
      }));
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  function aplicarEn(){
    conCambios(() => {
      recorrer(document.body);
      recorrer(document.querySelector('title'));
      const meta = document.querySelector('meta[name="description"]');
      if (meta){ metaOriginal = meta.content; const en = I18N_EN.meta; if (en) meta.content = en; }
    });
    observar();
  }
  function restaurar(){
    if (obs){ obs.disconnect(); obs = null; }
    conCambios(() => {
      htmls.forEach((h, el) => { el.innerHTML = h; });
      textos.forEach((v, n) => { n.nodeValue = v; });
      atributos.forEach((prev, el) => Object.keys(prev).forEach(a => el.setAttribute(a, prev[a])));
      const meta = document.querySelector('meta[name="description"]');
      if (meta && metaOriginal != null) meta.content = metaOriginal;
    });
    htmls.clear(); textos.clear(); atributos.clear(); metaOriginal = null;
  }

  function marcarBoton(){
    document.querySelectorAll('#langToggle [data-l]').forEach(s => s.classList.toggle('on', s.dataset.l === actual));
  }
  function set(lang, guardar = true){
    lang = lang === 'en' ? 'en' : 'es';
    if (guardar) { try { localStorage.setItem('idioma', lang); } catch (e) {} }
    if (lang === actual) { marcarBoton(); return; }
    actual = lang;
    document.documentElement.lang = lang;
    if (lang === 'en') aplicarEn(); else restaurar();
    marcarBoton();
  }
  function initialLang(guardado, navLang){
    if (guardado === 'en' || guardado === 'es') return guardado;
    return /^en\b/i.test(navLang || '') ? 'en' : 'es';
  }
  function init(){
    const b = document.getElementById('langToggle');
    if (b) b.addEventListener('click', () => set(actual === 'en' ? 'es' : 'en'));
    let guardado = null;
    try { guardado = localStorage.getItem('idioma'); } catch (e) {}
    set(initialLang(guardado, navigator.language), false);
    marcarBoton();
    document.documentElement.classList.remove('i18n-pendiente');
  }

  return { init, set, tx, initialLang, lang: () => actual };
})();
