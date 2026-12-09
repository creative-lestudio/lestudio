/* Hero v3: interruptor de visitante, carpeta de proyectos y carrusel "Trusted by" */
(function(){
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* Work carousel arrows */
(function(){var g=document.getElementById('portfolio-home-grid'),p=document.getElementById('wk-prev'),n=document.getElementById('wk-next');if(!g||!p||!n)return;
function step(d){g.scrollBy({left:d*Math.max(260,g.clientWidth*.6),behavior:'smooth'})}
p.addEventListener('click',function(){step(-1)});n.addEventListener('click',function(){step(1)});})();

/* Scroll reveal + counters */
(function(){
  var d=document,rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(rm||!('IntersectionObserver' in window))return;
  var sel='.hv-trust-head,.es-sec .hv-sech,.es-manifesto,.es-stats>div,#servicios .dd-sech,#servicios .dd-lead,.sv-row,#portafolio .dd-sech,#portafolio .wk-ctl,#resenas .tm-head,#resenas .glass,#faq .h-faq>div:first-child,#faq .faq-item,.rd-cta-title,.rd-cta-side,.rd-form';
  var els=[].slice.call(d.querySelectorAll(sel));
  d.documentElement.classList.add('js-rv');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('rv-in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(el,i){
    var sib=el.parentElement?[].indexOf.call(el.parentElement.children,el):0;
    el.classList.add('rv2');el.style.setProperty('--rd',Math.min(sib,6)*70+'ms');io.observe(el);
  });
  /* seguridad: nada queda oculto */
  setTimeout(function(){els.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add('rv-in')})},2500);
  /* contador de proyectos */
  var g=d.getElementById('portfolio-home-grid'),c=d.createElement('span');
  if(g){c.className='wk-count';var ctl=d.querySelector('#portafolio .wk-ctl');
    if(ctl){ctl.insertBefore(c,ctl.querySelector('#wk-prev'));
      var upd=function(){var cards=g.querySelectorAll('.proj'),n=cards.length;if(!n)return;var w=cards[0].offsetWidth+16,i=Math.min(n,Math.round(g.scrollLeft/w)+Math.max(1,Math.floor(g.clientWidth/w)));c.textContent=i+' de '+n+'  ·  Desliza →'};
      g.addEventListener('scroll',upd,{passive:true});setTimeout(upd,600);setTimeout(upd,1800);}
  }
})();
