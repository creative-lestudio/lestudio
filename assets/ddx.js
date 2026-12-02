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

// Hora local de las dos sedes (detalle de estudio con presencia real)
(function(){
  var el = document.querySelector('[data-clock]');
  if (!el) return;
  function t(tz){ try { return new Intl.DateTimeFormat('es-ES', { hour:'2-digit', minute:'2-digit', hour12:false, timeZone:tz }).format(new Date()); } catch(e){ return ''; } }
  function paint(){ var a = t('Europe/Madrid'), b = t('America/Caracas'); if (a && b) el.textContent = 'Madrid ' + a + ' · Caracas ' + b; }
  paint(); setInterval(paint, 30000);
})();

// Cursor contextual sobre proyectos (solo con ratón)
(function(){
  if (!window.matchMedia || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var tr = function(s){ return (window.I18N && I18N.tr) ? I18N.tr(s) : s; };
  var c = document.createElement('div');
  c.className = 'dd-cursor'; c.setAttribute('aria-hidden', 'true'); c.textContent = tr('Ver proyecto');
  document.body.appendChild(c);
  var x = 0, y = 0, raf = 0;
  function move(){ raf = 0; c.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)'; }
  document.addEventListener('mousemove', function(e){
    x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(move);
    var on = e.target.closest && e.target.closest('.proj, .v2-reel-set a, .prow');
    c.classList.toggle('on', !!on);
  }, { passive: true });
  document.addEventListener('mouseleave', function(){ c.classList.remove('on'); });
})();

// Valores: la fila más cercana al centro de la pantalla se ilumina (como en el estudio de referencia)
(function(){
  var rows = document.querySelectorAll('#dv-vals li');
  if (!rows.length) return;
  var ticking = false;
  function paint(){
    ticking = false;
    var mid = (window.innerHeight || 800) * 0.5, best = null, bd = 1e9;
    rows.forEach(function(r){ var b = r.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid); if (d < bd) { bd = d; best = r; } });
    rows.forEach(function(r){ r.classList.toggle('on', r === best && bd < (window.innerHeight || 800) * 0.45); });
  }
  function req(){ if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); paint();
})();
