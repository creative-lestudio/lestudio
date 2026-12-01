// Manifiesto: las palabras se iluminan una a una al desplazarse (respeta reduced-motion).
(function(){
  var el = document.querySelector('[data-reveal-words]');
  if (!el) return;
  var words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  var spans = words.map(function(w, i){
    var s = document.createElement('span');
    s.textContent = w;
    el.appendChild(s);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    return s;
  });
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) { spans.forEach(function(s){ s.className = 'on'; }); return; }
  var ticking = false;
  function paint(){
    ticking = false;
    var r = el.getBoundingClientRect(), vh = window.innerHeight || 800;
    var p = (vh * 0.85 - r.top) / (vh * 0.55 + r.height * 0.5);
    p = Math.max(0, Math.min(1, p));
    var n = Math.round(p * spans.length);
    spans.forEach(function(s, i){ s.className = i < n ? 'on' : ''; });
  }
  function req(){ if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  paint();
})();
