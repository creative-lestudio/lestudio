(function(){
  var d=document,nav=d.getElementById('bz-nav'),big=d.getElementById('bz-biglogo');
  /* barra: el logo aparece cuando el logo grande sale de pantalla */
  function onScroll(){if(!nav)return;var on=true;if(big){on=big.getBoundingClientRect().bottom<90}nav.classList.toggle('on',on)}
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
  /* menu movil */
  var b=d.getElementById('bz-burger');
  if(b){b.addEventListener('click',function(){var o=nav.classList.toggle('open');b.setAttribute('aria-expanded',o)});
    d.querySelectorAll('#bz-menu a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');b.setAttribute('aria-expanded','false')})})}
  /* carrusel de clientes: auto, pausa, flechas, arrastre */
  var wrap=d.getElementById('bz-wrap'),track=d.getElementById('bz-track');if(!wrap||!track)return;
  var pos=0,speed=1.15,paused=false,glide=0,dragging=false,sx=0,sp=0,moved=0;
  var half=function(){return track.scrollWidth/2};
  function norm(){var h=half();if(!h)return;while(pos>=h)pos-=h;while(pos<0)pos+=h}
  function frame(){
    if(!dragging){
      if(Math.abs(glide)>.5){var st=glide*.12;pos+=st;glide-=st}
      else if(!paused)pos+=speed;
    }
    norm();wrap.scrollLeft=pos;requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  var pb=d.getElementById('bz-pause');
  pb&&pb.addEventListener('click',function(){paused=!paused;pb.setAttribute('aria-pressed',paused);pb.setAttribute('aria-label',paused?'Reanudar':'Pausar')});
  var step=function(){return Math.max(260,wrap.clientWidth*.45)};
  d.getElementById('bz-prev')&&d.getElementById('bz-prev').addEventListener('click',function(){glide-=step()});
  d.getElementById('bz-next')&&d.getElementById('bz-next').addEventListener('click',function(){glide+=step()});
  wrap.addEventListener('pointerdown',function(e){dragging=true;sx=e.clientX;sp=pos;moved=0;wrap.classList.add('drag');try{wrap.setPointerCapture(e.pointerId)}catch(_){}});
  wrap.addEventListener('pointermove',function(e){if(!dragging)return;moved=e.clientX-sx;pos=sp-moved;norm()});
  function end(){dragging=false;wrap.classList.remove('drag')}
  wrap.addEventListener('pointerup',end);wrap.addEventListener('pointercancel',end);wrap.addEventListener('pointerleave',function(){if(dragging)end()});
  wrap.addEventListener('dragstart',function(e){e.preventDefault()});
})();
