/* Hero v3: interruptor de visitante, carpeta de proyectos y carrusel "Trusted by" */
(function(){
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- interruptor "Soy cliente / Quiero ser cliente" ----
  var sw = document.getElementById('pn-switch');
  var card = document.getElementById('hv-contact');
  var modes = {
    new: { k: 'Quiero ser cliente', h: '¿Tienes un proyecto en mente?', p: 'Cuéntanos qué quieres conseguir y te respondemos con el siguiente paso en menos de 24 horas.', b: 'Pedir propuesta' },
    client: { k: 'Soy cliente', h: '¿Necesitas algo de tu proyecto?', p: 'Escríbenos y tu equipo te responde: cambios, entregas, nuevas ideas o soporte.', b: 'Escribir a mi equipo' }
  };
  function setMode(isClient){
    if(!sw || !card) return;
    sw.setAttribute('aria-checked', isClient ? 'true' : 'false');
    var m = isClient ? modes.client : modes.new;
    var q = function(s){ return card.querySelector(s); };
    q('[data-mode-k]').textContent = m.k;
    q('[data-mode-h]').textContent = m.h;
    q('[data-mode-p]').textContent = m.p;
    var btn = q('[data-mode-btn]');
    btn.firstChild.nodeValue = m.b + ' ';
    btn.setAttribute('onclick', isClient
      ? "openContactForm('Hola, ya soy cliente de LE STUDIO y necesito ayuda con mi proyecto.', null, 'support')"
      : "openContactForm('Hola, quiero hablar sobre mi proyecto.', null, 'quote')");
  }
  if(sw){
    sw.addEventListener('click', function(e){
      var opt = e.target.closest ? e.target.closest('.pn-opt') : null;
      var isClient = opt ? opt.getAttribute('data-v') === 'client' : sw.getAttribute('aria-checked') !== 'true';
      setMode(isClient);
    });
  }

  // ---- menú móvil ----
  var burger = document.getElementById('pn-burger'), pn = document.getElementById('pn');
  if(burger && pn){
    burger.addEventListener('click', function(){ var o = pn.classList.toggle('open'); burger.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    pn.querySelectorAll('.pn-menu a').forEach(function(a){ a.addEventListener('click', function(){ pn.classList.remove('open'); burger.setAttribute('aria-expanded','false'); }); });
  }

  // ---- carpeta de proyectos ----
  var rail = document.getElementById('hv-rail');
  function nudge(dir){ if(rail) rail.scrollBy({ left: dir * (rail.clientWidth * 0.8), behavior: reduce ? 'auto' : 'smooth' }); }
  var pp = document.getElementById('hv-prev'), pnx = document.getElementById('hv-next');
  if(pp) pp.addEventListener('click', function(){ nudge(-1); });
  if(pnx) pnx.addEventListener('click', function(){ nudge(1); });

  // ---- Trusted by: auto-scroll con pausa, flechas y arrastre ----
  var wrap = document.getElementById('pt-wrap'), track = document.getElementById('pt-track');
  var bPause = document.getElementById('pt-pause'), bPrev = document.getElementById('pt-prev'), bNext = document.getElementById('pt-next');
  if(!wrap || !track) return;
  var offset = 0, half = 1, paused = reduce, hover = false, dragging = false, moved = false, startX = 0, startOff = 0, glide = 0;
  function measure(){ half = track.scrollWidth / 2 || 1; }
  window.addEventListener('resize', measure); window.addEventListener('load', measure); setTimeout(measure, 400);
  function norm(){ while(offset <= -half) offset += half; while(offset > 0) offset -= half; }
  function tick(){
    if(glide){ var step = glide * 0.12; offset += step; glide -= step; if(Math.abs(glide) < 0.5) glide = 0; norm(); }
    else if(!paused && !hover && !dragging){ offset -= 0.55; norm(); }
    track.style.transform = 'translate3d(' + offset + 'px,0,0)';
    requestAnimationFrame(tick);
  }
  measure(); requestAnimationFrame(tick);
  function setPaused(v){ paused = v; if(bPause){ bPause.setAttribute('aria-pressed', v ? 'true' : 'false'); bPause.setAttribute('aria-label', v ? 'Reanudar carrusel' : 'Pausar carrusel'); } }
  setPaused(paused);
  if(bPause) bPause.addEventListener('click', function(){ setPaused(!paused); });
  if(bPrev) bPrev.addEventListener('click', function(){ glide += 320; });
  if(bNext) bNext.addEventListener('click', function(){ glide -= 320; });
  wrap.addEventListener('mouseenter', function(){ hover = true; });
  wrap.addEventListener('mouseleave', function(){ hover = false; });
  wrap.addEventListener('pointerdown', function(e){ dragging = true; moved = false; startX = e.clientX; startOff = offset; wrap.classList.add('dragging'); glide = 0; });
  window.addEventListener('pointermove', function(e){ if(!dragging) return; var dx = e.clientX - startX; if(Math.abs(dx) > 4) moved = true; offset = startOff + dx; norm(); });
  window.addEventListener('pointerup', function(){ dragging = false; wrap.classList.remove('dragging'); });
  wrap.addEventListener('click', function(e){ if(moved){ e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
})();
