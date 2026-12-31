/* Consentement aux témoins (Loi 25, Québec).
   Google Analytics, Google Tag Manager, le pixel Meta et PostHog ne se chargent qu'après « Accepter ».
   Le choix est gardé 12 mois dans localStorage ; le lien « Gérer les témoins » du pied de page permet de le changer. */
(function(){
  var CLE = 'myspot_temoins', DUREE = 365 * 24 * 3600 * 1000, charge = false, bandeau = null, retour = null;

  function lire(){
    try {
      var c = JSON.parse(localStorage.getItem(CLE));
      if (c && (c.choix === 'oui' || c.choix === 'non') && Date.now() - c.date < DUREE) return c.choix;
    } catch (e) {}
    return null;
  }
  function garder(choix){
    try { localStorage.setItem(CLE, JSON.stringify({choix: choix, date: Date.now()})); } catch (e) {}
  }
  function script(src){
    var s = document.createElement('script');
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  function chargerOutils(){
    if (charge) return;
    charge = true;
    /* Google Analytics G-2EHVE13T4W + conteneur GTM-PSWNVFDS */
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-2EHVE13T4W');
    script('https://www.googletagmanager.com/gtag/js?id=G-2EHVE13T4W');
    script('https://www.googletagmanager.com/gtm.js?id=GTM-PSWNVFDS');
    /* Pixel Meta 1580522387216173 (portfolio My Spot Barbershop Montréal) */
    if (!window.fbq) {
      var n = window.fbq = function(){ n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      script('https://connect.facebook.net/en_US/fbevents.js');
    }
    window.fbq('init', '1580522387216173');
    window.fbq('track', 'PageView');
    /* PostHog */
    script('/js/posthog.js');
  }

  function effacerTemoins(){
    var h = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function(c){
      var nom = c.split('=')[0].trim();
      if (!/^(_ga|_gid|_gat|_gcl|_fbp|_fbc)/.test(nom)) return;
      ['', ';domain=' + h, ';domain=.' + h].forEach(function(d){
        document.cookie = nom + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
      });
    });
    try {
      Object.keys(sessionStorage).forEach(function(k){ if (/^ph_|posthog/.test(k)) sessionStorage.removeItem(k); });
    } catch (e) {}
  }

  function fermer(){
    if (!bandeau) return;
    bandeau.remove(); bandeau = null;
    if (retour) { retour.focus(); retour = null; }
  }
  function choisir(choix){
    garder(choix);
    fermer();
    if (choix === 'oui') { chargerOutils(); return; }
    effacerTemoins();
    if (charge) location.reload(); /* arrête les outils déjà chargés */
  }
  function ouvrir(){
    if (bandeau) return;
    bandeau = document.createElement('section');
    bandeau.className = 'temoins';
    bandeau.setAttribute('aria-label', 'Témoins (cookies)');
    bandeau.tabIndex = -1;
    bandeau.innerHTML =
      '<p>Avec ton accord, nous utilisons Google, Meta et PostHog pour mesurer les visites et nos publicités. ' +
      'Rien n\'est activé avant ton choix. <a href="/politique-confidentialite">En savoir plus</a></p>' +
      '<div class="temoins-choix"><button type="button" class="btn btn-or" data-choix="non">Refuser</button>' +
      '<button type="button" class="btn btn-or" data-choix="oui">Accepter</button></div>';
    bandeau.addEventListener('click', function(ev){
      var b = ev.target.closest('[data-choix]');
      if (b) choisir(b.getAttribute('data-choix'));
    });
    document.body.appendChild(bandeau);
  }

  if (lire() === 'oui') chargerOutils();
  function pret(){
    if (!lire()) ouvrir();
    document.addEventListener('click', function(ev){
      var b = ev.target.closest && ev.target.closest('[data-temoins]');
      if (!b) return;
      retour = b; ouvrir(); bandeau.focus();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pret); else pret();
})();
