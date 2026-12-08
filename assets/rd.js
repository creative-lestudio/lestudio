/* Formulario de contacto en línea: reutiliza el envío del formulario de la ventana (mismo destino, antispam y seguimiento). */
(function(){
  var f = document.getElementById('rd-form'); if(!f) return;
  var $ = function(id){ return document.getElementById(id); };
  var msg = $('rd-msg'), btn = $('rd-send');
  function say(t, cls){ msg.hidden = !t; msg.textContent = t || ''; msg.className = 'rd-msg ' + (cls || ''); }
  f.addEventListener('submit', function(e){
    e.preventDefault(); say('');
    var name = $('rd-name').value.trim(), email = $('rd-email').value.trim(), text = $('rd-message').value.trim();
    if(!name) { say('Por favor, dinos tu nombre.', 'err'); $('rd-name').focus(); return; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('Introduce un email válido para poder responderte.', 'err'); $('rd-email').focus(); return; }
    if(!text) { say('Cuéntanos brevemente qué necesitas.', 'err'); $('rd-message').focus(); return; }
    if(!$('rd-terms').checked) { say('Necesitamos que aceptes la política de privacidad.', 'err'); return; }
    if(typeof window.openContactForm !== 'function' || typeof window.submitContactForm !== 'function'){ say('No se pudo enviar. Escríbenos por WhatsApp o email.', 'err'); return; }
    window.openContactForm('', null, 'quote');
    window.closeContactForm && window.closeContactForm();
    $('contact-name').value = name; $('contact-email').value = email; $('contact-phone').value = $('rd-phone').value.trim();
    $('contact-company').value = $('rd-company').value.trim(); $('contact-message').value = text;
    $('contact-gotcha').value = $('rd-gotcha').value; $('contact-terms').checked = true;
    btn.disabled = true; say('Enviando…');
    Promise.resolve(window.submitContactForm()).then(function(){
      var ok = !$('contact-success-panel').classList.contains('hidden');
      if(ok){ f.reset(); say('¡Gracias! Hemos recibido tu mensaje. Te respondemos en menos de 24 horas.', 'ok'); }
      else { say('No pudimos enviarlo. Inténtalo de nuevo o escríbenos por WhatsApp.', 'err'); }
    }).catch(function(){ say('No pudimos enviarlo. Inténtalo de nuevo o escríbenos por WhatsApp.', 'err'); })
      .then(function(){ btn.disabled = false; $('contact-modal').classList.remove('open'); });
  });
})();
