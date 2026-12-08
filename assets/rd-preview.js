/* Vista previa interactiva de un sitio web o app dentro de un marco de navegador / móvil.
   - Si el sitio permite incrustarse (data-embed="iframe"), carga el sitio real en vivo.
   - Si no (muchos como Shopify lo bloquean), usa capturas completas que se pueden recorrer con scroll. */
(function(){
  document.querySelectorAll('.rd-preview').forEach(function(root){
    var screens = {desktop: root.querySelector('[data-screen=desktop]'), mobile: root.querySelector('[data-screen=mobile]')};
    var btns = root.querySelectorAll('[data-device]');
    var stage = root.querySelector('.rd-pv-stage');
    var url = root.getAttribute('data-url');
    var live = root.getAttribute('data-embed') === 'iframe';
    if(live){
      Object.keys(screens).forEach(function(k){
        var s = screens[k]; if(!s) return;
        var f = document.createElement('iframe');
        f.src = url; f.loading = 'lazy'; f.title = 'Vista previa interactiva'; f.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups');
        s.querySelector('.rd-pv-scroll').replaceChildren(f);
      });
    }
    function setDevice(d){
      root.setAttribute('data-device-active', d);
      btns.forEach(function(b){ var on = b.getAttribute('data-device') === d; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }
    btns.forEach(function(b){ b.addEventListener('click', function(){ setDevice(b.getAttribute('data-device')); }); });
    setDevice('desktop');
    var auto = root.querySelector('[data-auto]'), raf = 0, running = false;
    function active(){ return screens[root.getAttribute('data-device-active')].querySelector('.rd-pv-scroll'); }
    function stop(){ running = false; cancelAnimationFrame(raf); if(auto){ auto.classList.remove('on'); auto.textContent = 'Recorrer solo ▶'; } }
    function step(){
      if(!running) return; var el = active();
      if(el.scrollTop + el.clientHeight >= el.scrollHeight - 2){ stop(); return; }
      el.scrollTop += 1.6; raf = requestAnimationFrame(step);
    }
    if(auto){
      auto.addEventListener('click', function(){
        if(running){ stop(); return; }
        if(active().scrollTop > 0 && active().scrollTop + active().clientHeight >= active().scrollHeight - 2) active().scrollTop = 0;
        running = true; auto.classList.add('on'); auto.textContent = 'Pausar ❚❚'; step();
      });
      ['wheel','touchstart','pointerdown'].forEach(function(ev){ stage.addEventListener(ev, function(){ if(running) stop(); }, {passive:true}); });
      btns.forEach(function(b){ b.addEventListener('click', stop); });
    }
  });
})();
