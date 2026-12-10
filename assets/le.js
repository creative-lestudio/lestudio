(function(){
  var d=document,nav=d.getElementById('le-nav'),panel=d.getElementById('le-panel'),burger=d.getElementById('le-burger');
  if(!nav)return;
  /* tono del menu segun la seccion que tiene debajo + logo central tras el hero */
  var hero=d.getElementById('inicio'),secs=[].slice.call(d.querySelectorAll('[data-tone]')).filter(function(e){return e!==nav});
  function tone(){
    var y=32,t='dark';
    secs.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y)t=s.getAttribute('data-tone')});
    nav.setAttribute('data-tone',t);
    var hb=hero?hero.getBoundingClientRect().bottom:0;
    nav.classList.toggle('on',hero?hb<120:true);
  }
  addEventListener('scroll',tone,{passive:true});addEventListener('resize',tone);tone();
  /* enlace activo */
  var links=[].slice.call(d.querySelectorAll('.le-nav-l a,.le-nav-r>a'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var id=e.target.id==='portafolio'?'proyectos':e.target.id;links.forEach(function(a){a.classList.toggle('is-active',a.getAttribute('data-s')===id)})}})},{rootMargin:'-45% 0px -50% 0px'});
    ['servicios','portafolio','contacto'].forEach(function(id){var el=d.getElementById(id);el&&io.observe(el)});
  }
  var path=location.pathname.replace(/^\/en\//,'/');
  links.forEach(function(a){var k=a.getAttribute('data-s');if(k&&k!=='contacto'&&path.indexOf('/'+k+'/')===0){a.classList.add('is-active');a.setAttribute('aria-current','page')}});
  /* menu movil accesible */
  function setOpen(o){nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú');panel.hidden=!o;d.documentElement.style.overflow=o?'hidden':''}
  burger&&burger.addEventListener('click',function(){setOpen(!nav.classList.contains('open'))});
  panel&&panel.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setOpen(false)})});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setOpen(false);burger.focus()}});
  addEventListener('resize',function(){if(innerWidth>900&&nav.classList.contains('open'))setOpen(false)});
  /* aparicion breve */
  if(!(matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)&&'IntersectionObserver' in window){
    var els=[].slice.call(d.querySelectorAll('.le-eyebrow,.le-intro-t,.le-intro .le-link,.le-sech,.le-clients ul,.le-mail,.le-cta-sub,.le-cols'));
    d.documentElement.classList.add('le-js');
    var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(el){el.classList.add('le-r');o.observe(el)});
    setTimeout(function(){els.forEach(function(el){el.classList.add('in')})},4000);
  }
})();
