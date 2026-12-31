/* Suivi des clics importants (réservation et téléphone) pour Google Analytics, le pixel Meta et PostHog. */
(function(){
  function envoyer(nom, params){
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === 'function') { window.gtag('event', nom, params); }
    else { window.dataLayer.push(Object.assign({event: nom}, params)); }
    if (typeof window.fbq === 'function') {
      window.fbq('track', nom === 'clic_telephone' ? 'Contact' : 'Schedule', params);
    }
    if (window.posthog && typeof window.posthog.capture === 'function') {
      window.posthog.capture(nom, params);
    }
  }
  function nomDe(a){
    var carte = a.closest('.barbier, article, li');
    var t = carte && carte.querySelector('.carte-titre, h2, h3');
    return (t ? t.textContent : a.textContent).trim().slice(0, 60);
  }
  document.addEventListener('click', function(ev){
    var a = ev.target.closest && ev.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var page = location.pathname;
    if (href.indexOf('tel:') === 0) {
      envoyer('clic_telephone', {numero: href.slice(4), page: page});
    } else if (a.hasAttribute('data-booksy') || /booksy\.com|setmore\.com/.test(href)) {
      envoyer('clic_reserver', {professionnel: nomDe(a), page: page});
    }
  }, true);
})();
