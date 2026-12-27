/* Technoroscope — médaillons professionnels des signes, 27 décembre 2026.
   Script additif, prêt à déposer, rien en ligne. À charger APRÈS
   technoroscope-i18n.js dans technoroscope.html :
   <script src="/technoroscope-medaillons.js?v=1"></script>
   Ne change ni les textes, ni le calcul, ni les langues : il restructure
   seulement les boutons des signes (médaillon + nom + dates numériques,
   lisibles dans toutes les langues) et l'en-tête du résultat. Le nom du
   signe reste lu par les lecteurs d'écran, le glyphe est décoratif. */
(function () {
  var DATES = {
    belier: '21.03 – 19.04', taureau: '20.04 – 20.05', gemeaux: '21.05 – 20.06',
    cancer: '21.06 – 22.07', lion: '23.07 – 22.08', vierge: '23.08 – 22.09',
    balance: '23.09 – 22.10', scorpion: '23.10 – 21.11', sagittaire: '22.11 – 21.12',
    capricorne: '22.12 – 19.01', verseau: '20.01 – 18.02', poissons: '19.02 – 20.03'
  };
  function medal(glyph) {
    var m = document.createElement('span');
    m.className = 'tz-medal'; m.setAttribute('aria-hidden', 'true');
    var g = document.createElement('span');
    g.className = 'tz-glyph'; g.textContent = glyph;
    m.appendChild(g); return m;
  }
  function dressButtons() {
    document.querySelectorAll('.signs button[data-sign]').forEach(function (b) {
      var nameSpan = b.querySelector('span:not(.tz-medal):not(.tz-glyph)');
      var name = nameSpan ? nameSpan.textContent.trim() : '';
      if (b.classList.contains('tz-sign')) {
        var label = b.querySelector('.tz-sign-name');
        if (label && name && label.textContent !== name) label.textContent = name;
        if (name) b.setAttribute('aria-label', name + ', ' + (DATES[b.dataset.sign] || ''));
        return;
      }
      var glyph = (b.textContent || '').trim().charAt(0);
      b.classList.add('tz-sign');
      b.textContent = '';
      /* Nom en premier dans le DOM (ordre visuel par CSS) : le rendu du
         site écrit le nom traduit dans le premier span du bouton. */
      var n = document.createElement('span');
      n.className = 'tz-sign-name'; n.textContent = name;
      b.appendChild(n);
      b.appendChild(medal(glyph));
      var d = document.createElement('span');
      d.className = 'tz-sign-dates'; d.setAttribute('aria-hidden', 'true');
      d.textContent = DATES[b.dataset.sign] || '';
      b.appendChild(d);
      if (name) b.setAttribute('aria-label', name + ', ' + (DATES[b.dataset.sign] || ''));
      /* technoroscope-i18n.js écrit le nom traduit dans le premier span du
         bouton à chaque rendu : on garde ce span comme nom, les changements
         de langue continuent donc de fonctionner sans toucher au fichier. */
      n.dataset.tzName = '1';
    });
  }
  function dressResult() {
    var head = document.querySelector('.result-sign');
    if (!head || head.querySelector('.tz-medal')) return;
    var text = (head.textContent || '').trim();
    if (!text) return;
    var glyph = text.charAt(0), name = text.slice(1).trim();
    head.textContent = '';
    head.appendChild(medal(glyph));
    head.appendChild(document.createTextNode(name));
  }
  function dress() { dressButtons(); dressResult(); }
  dress();
  /* Le rendu du site réécrit le résultat à chaque signe/langue : on
     ré-habille après coup, sans boucle (on ignore nos propres ajouts). */
  var busy = false;
  new MutationObserver(function () {
    if (busy) return; busy = true;
    requestAnimationFrame(function () { dress(); busy = false; });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
