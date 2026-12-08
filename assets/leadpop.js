// Ventana de contacto: se abre 5 s después de entrar (una vez por sesión) con dos vías:
// "Enviar solicitud" (por correo, usa el mismo envío del formulario del sitio) y WhatsApp.
(function(){
  var KEY = 'dd_pop_seen';
  try { if (sessionStorage.getItem(KEY)) return; } catch(e){}
  var cfg = window.SITE_CONFIG || {};
  var tr = function(t){ return (window.I18N && I18N.tr) ? I18N.tr(t) : t; };
  var pop = null, lastFocus = null;

  function build(){
    pop = document.createElement('div');
    pop.className = 'dd-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-modal', 'true');
    pop.setAttribute('aria-labelledby', 'dd-pop-title');
    pop.innerHTML =
      '<div class="dd-pop-box">' +
        '<button type="button" class="dd-pop-x" aria-label="' + tr('Cerrar') + '"><i class="x"></i></button>' +
        '<div class="dd-pop-main">' +
          '<p class="dd-pop-eyebrow">' + tr('Contacto') + '</p>' +
          '<h2 id="dd-pop-title">' + tr('¿Hablamos de tu proyecto?') + '</h2>' +
          '<p class="dd-pop-sub">' + tr('Déjanos tus datos y te respondemos en menos de 24 horas, o escríbenos directo por WhatsApp.') + '</p>' +
          '<form novalidate>' +
            '<input type="text" name="name" autocomplete="name" placeholder="' + tr('Tu nombre') + '" aria-label="' + tr('Tu nombre') + '" required>' +
            '<input type="email" name="email" autocomplete="email" placeholder="' + tr('Tu email') + '" aria-label="' + tr('Tu email') + '" required>' +
            '<textarea name="message" rows="3" placeholder="' + tr('Cuéntanos qué necesitas (opcional)') + '" aria-label="' + tr('Cuéntanos qué necesitas (opcional)') + '"></textarea>' +
            '<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
            '<label class="dd-check"><input type="checkbox" name="terms"><span>' + tr('He leído y acepto la') + ' <a href="' + (location.pathname.indexOf('/en/') === 0 ? '/en/' : '/') + 'privacidad/" target="_blank" rel="noopener">' + tr('política de privacidad') + '</a> ' + tr('y que LE STUDIO me contacte para responder mi solicitud.') + '</span></label>' +
            '<p class="dd-pop-err" role="alert" hidden></p>' +
            '<div class="dd-pop-act">' +
              '<button type="submit" class="dd-send">' + tr('Enviar solicitud') + '</button>' +
              '<a class="dd-wa" target="_blank" rel="noopener">WhatsApp</a>' +
            '</div>' +
          '</form>' +
        '</div>' +
        '<div class="dd-pop-ok" hidden>' +
          '<h2>' + tr('Recibimos tu solicitud.') + '</h2>' +
          '<p class="dd-pop-sub">' + tr('Te responderemos en menos de 24 horas.') + '</p>' +
          '<div class="dd-pop-act"><button type="button" class="dd-wa dd-close">' + tr('Cerrar') + '</button></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(pop);

    var wa = pop.querySelector('.dd-wa');
    var waMsg = tr('Hola, quiero contarles sobre mi proyecto.');
    if (cfg.WHATSAPP_NUMBER) wa.href = 'https://wa.me/' + cfg.WHATSAPP_NUMBER + '?text=' + encodeURIComponent(waMsg);
    wa.addEventListener('click', function(){ if (window.trackEvent) trackEvent('popup_whatsapp'); });

    pop.querySelector('.dd-pop-x').addEventListener('click', close);
    pop.querySelector('.dd-close').addEventListener('click', close);
    pop.addEventListener('mousedown', function(e){ if (e.target === pop) close(); });
    pop.addEventListener('keydown', function(e){
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var f = pop.querySelectorAll('button:not([hidden]),input:not([tabindex="-1"]),textarea,a[href]');
      f = Array.prototype.filter.call(f, function(el){ return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    pop.querySelector('form').addEventListener('submit', submit);
  }

  function submit(e){
    e.preventDefault();
    var form = e.target, err = pop.querySelector('.dd-pop-err');
    var name = form.name.value.trim(), email = form.email.value.trim(), message = form.message.value.trim();
    var fail = function(msg, el){ err.textContent = tr(msg); err.hidden = false; if (el) el.focus(); };
    if (!name) return fail('Por favor, dinos tu nombre.', form.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('Introduce un email válido para poder responderte.', form.email);
    if (!form.terms.checked) return fail('Necesitamos que aceptes la política de privacidad para poder responderte.', form.terms);
    err.hidden = true;
    var btn = form.querySelector('.dd-send'), label = btn.textContent;
    btn.disabled = true; btn.textContent = tr('Enviando...');
    var fields = { name: name, email: email, phone: '', company: '', service: 'No estoy seguro',
      message: message || tr('Solicitud de contacto desde la ventana de la web.'), _gotcha: form._gotcha.value };
    Promise.resolve(window.submitLead ? window.submitLead(fields) : { ok: false }).then(function(r){
      btn.disabled = false; btn.textContent = label;
      if (r && r.ok) {
        pop.querySelector('.dd-pop-main').hidden = true;
        pop.querySelector('.dd-pop-ok').hidden = false;
        if (window.trackEvent) trackEvent('popup_submit');
      } else {
        fail('No pudimos enviarlo. Escríbenos por WhatsApp y lo resolvemos enseguida.');
      }
    }).catch(function(){
      btn.disabled = false; btn.textContent = label;
      fail('No pudimos enviarlo. Escríbenos por WhatsApp y lo resolvemos enseguida.');
    });
  }

  function open(){
    if (pop) return;
    // No interrumpir si ya hay un formulario abierto o la persona está escribiendo
    var cm = document.getElementById('contact-modal');
    if (cm && cm.classList.contains('open')) return;
    var ae = document.activeElement;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
    try { sessionStorage.setItem(KEY, '1'); } catch(e){}
    build();
    lastFocus = document.activeElement;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      pop.classList.add('open');
      var n = pop.querySelector('input[name=name]'); if (n) n.focus({ preventScroll: true });
    }); });
    if (window.trackEvent) trackEvent('popup_open');
  }

  function close(){
    if (!pop) return;
    pop.classList.remove('open');
    var p = pop; setTimeout(function(){ if (p && p.parentNode) p.parentNode.removeChild(p); }, 600);
    pop = null;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch(e){} }
  }

  // Sin ventana automática: solo en ordenador, una vez, si la persona va a salir de la página tras 20 s.
  function start(){
    if (!window.matchMedia || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    var armed = false;
    setTimeout(function(){ armed = true; }, 20000);
    document.addEventListener('mouseout', function once(e){
      if (!armed || e.relatedTarget || e.clientY > 0) return;
      document.removeEventListener('mouseout', once);
      open();
    });
  }
  start();
})();
