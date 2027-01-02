/* Retour vers LE 80's — onglet intégré + lecteur plein écran, Technorizon.fr
   Déposer ce fichier à la racine du site, ainsi que 2E7EF0CC-762F-47E3-8F98-C71B72A159B5-photo-0E3DCC0F-F7BD-4FBD-8161-1FFC9C920048.jpg,
   puis ajouter avant </body> dans index.html :
   <script src="retour-80s.js?v=20270101b" defer></script>
   Onglet NON flottant : inséré dans la page, entre le bloc
   Infos/Météo/Horoscope (.v2-grid) et la section
   « Écoutez Technorizon partout » (.v2-platforms).
   Lecteur : tient entier sur l'écran du téléphone (100dvh, aucun
   défilement), comme une application.
   Ne touche pas au lecteur principal : il le met seulement en pause
   quand le flux 80's démarre, pour éviter deux sons simultanés. */
(function () {
  'use strict';
  if (document.getElementById('tz80-tab')) return;
  var STREAM = 'https://radio.technorizon.fr/listen/retour_vers_le_80s/radio.mp3';
  var NOW = 'https://radio.technorizon.fr/api/nowplaying/retour_vers_le_80s';
  var REQ = 'https://radio.technorizon.fr/api/station/2/requests';

  var css = [
    /* Onglet intégré dans le flux de la page (pas flottant) */
    '#tz80-tabwrap{margin-top:22px}',
    '#tz80-tab{width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;',
    'padding:16px 18px;border-radius:16px;border:1px solid rgba(255,122,0,.85);',
    'background:radial-gradient(60% 120% at 85% 50%,rgba(255,106,0,.22),transparent 60%),linear-gradient(105deg,rgba(24,24,24,.97),rgba(5,5,5,.98) 65%);',
    'color:#fff;font:700 16px Inter,-apple-system,Arial,sans-serif;cursor:pointer;box-shadow:0 12px 32px rgba(0,0,0,.5);touch-action:manipulation;text-align:center}',
    '#tz80-tab b{color:#ff7600;font-style:italic;font-weight:900}',
    '#tz80-tab small{color:#bbb;font-weight:500;font-size:13px}',
    /* Lecteur plein écran, tient sans défilement */
    '#tz80-overlay{position:fixed;inset:0;height:100dvh;z-index:9999;display:none;overflow:hidden;background:radial-gradient(55% 45% at 8% 72%,rgba(255,92,0,.20),transparent 65%),radial-gradient(45% 40% at 96% 55%,rgba(255,92,0,.16),transparent 65%),linear-gradient(180deg,#050505,#000);color:#fff;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}',
    '#tz80-overlay.open{display:block}',
    '.tz80-wrap{height:100dvh;max-width:1280px;margin:auto;padding:14px 42px calc(12px + env(safe-area-inset-bottom));box-sizing:border-box;display:flex;flex-direction:column}',
    '#tz80-overlay{width:100%;max-width:100vw;overflow:hidden}.tz80-wrap{width:100%;max-width:100vw;overflow:hidden;padding-left:16px;padding-right:16px}.tz80-wrap *{max-width:100%;box-sizing:border-box;min-width:0}.tz80-controls{flex-wrap:nowrap;gap:clamp(8px,3vw,20px);justify-content:space-between;width:100%}#tz80-now{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere;line-height:1.25}.tz80-vol{flex:1;width:auto}.tz80-vol input{flex:1;min-width:0;width:auto}.tz80-cassette{object-fit:cover!important;object-position:80% 22%!important;transform:scale(1.05);transform-origin:80% 22%;background:#000;-webkit-mask-image:none!important;mask-image:none!important;opacity:1!important;filter:none!important}.tz80-head::after{content:"©";position:absolute;left:86%;bottom:30%;z-index:4;color:#fff;font:700 15px Arial,sans-serif;text-shadow:0 1px 4px #000}.tz80-wrap::after{content:none;flex:none;display:block;width:100%;text-align:center;color:#d8d8e6;font:600 clamp(11px,3.2vw,14px) Arial,sans-serif;letter-spacing:.04em;padding:8px 4px 2px}',
    '.tz80-head{flex:none;position:relative;display:flex;justify-content:center;align-items:center;height:14dvh;overflow:hidden;padding:0 52px}',
    '.tz80-head img{width:min(540px,88vw);height:14dvh;max-height:14dvh;object-fit:contain;object-position:center;margin:0 auto;transform:scale(2.15);display:block}',
    '.tz80-close{position:absolute;right:0;top:2px;z-index:3;flex:none;width:44px;height:44px;border-radius:50%;border:1px solid #444;background:rgba(0,0,0,.4);color:#fff;font-size:20px;cursor:pointer;touch-action:manipulation}',
    '.tz80-card{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;border:1px solid rgba(255,255,255,.16);border-radius:24px;background:radial-gradient(60% 90% at 78% 42%,rgba(255,106,0,.13),transparent 58%),linear-gradient(105deg,rgba(24,24,24,.96),rgba(5,5,5,.98) 62%);box-shadow:0 28px 80px rgba(0,0,0,.75);overflow:hidden;padding:clamp(16px,3.4dvh,42px) 48px clamp(12px,2.4dvh,34px);box-sizing:border-box}',
    '.tz80-grid{flex:1;min-height:0;display:grid;grid-template-columns:minmax(430px,1.05fr) minmax(360px,.95fr);gap:34px;align-items:center}',
    '.tz80-badge{display:inline-flex;align-items:center;gap:9px;border:1px solid rgba(255,122,0,.75);border-radius:999px;padding:7px 15px;color:#ffb066;letter-spacing:.22em;font-size:12px;font-weight:700}',
    '.tz80-badge i{width:7px;height:7px;border-radius:50%;background:#ff7a00;box-shadow:0 0 12px #ff7a00}',
    '.tz80-h{margin:clamp(10px,2.2dvh,24px) 0 0;font-weight:500;line-height:.98}.tz80-retour{display:block;font-size:clamp(36px,6dvh,64px);font-style:italic;letter-spacing:-.035em}',
    '.tz80-le{display:block;color:#ff7600;font-size:clamp(58px,10.5dvh,112px);font-style:italic;font-weight:900;letter-spacing:-.055em;line-height:.98}',
    '.tz80-sub{margin-top:clamp(6px,1.4dvh,14px);color:#e8e8e8;font-size:19px}.tz80-sub span{color:#aaa}',
    '.tz80-now{margin-top:clamp(6px,1.4dvh,16px);color:#ffb066;font-size:15px;min-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.tz80-progress{margin-top:clamp(12px,2.6dvh,30px)}.tz80-track{height:4px;border-radius:99px;background:#3a3a3a}.tz80-fill{height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#ff5c00,#ff8a00)}',
    '.tz80-times{display:flex;justify-content:space-between;color:#ddd;font-size:14px;margin-top:8px}',
    '.tz80-controls{display:flex;align-items:center;gap:34px;margin-top:clamp(10px,2.2dvh,24px)}.tz80-controls button{font-size:27px;color:#fff;background:none;border:0;cursor:pointer}',
    '.tz80-play{width:clamp(64px,10dvh,88px);height:clamp(64px,10dvh,88px);border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffa13d,#ff6a00 65%);display:grid;place-items:center;font-size:34px!important;box-shadow:0 16px 42px rgba(255,106,0,.35);touch-action:manipulation}',
    '.tz80-visual{min-width:0}.tz80-cassette{width:100%;height:min(38dvh,405px);object-fit:cover;border-radius:18px;mask-image:radial-gradient(ellipse 88% 88% at center,#000 62%,transparent 100%);-webkit-mask-image:radial-gradient(ellipse 88% 88% at center,#000 62%,transparent 100%)}',
    '.tz80-volume{display:flex;align-items:center;gap:14px;margin-top:clamp(8px,1.8dvh,18px);padding:0 8px}.tz80-volume input{flex:1;min-width:0;accent-color:#ff7600}',
    '.tz80-bottom{flex:none;display:grid;grid-template-columns:1.1fr 1fr 1fr;margin-top:clamp(12px,2.8dvh,38px);max-width:720px}',
    '.tz80-bottom div{padding:2px 26px;border-left:1px solid #333}.tz80-bottom div:first-child{padding-left:0;border-left:0}',
    '.tz80-bottom strong{display:block;font-size:13px}.tz80-bottom small{display:block;color:#bbb;margin-top:4px;font-size:13px}',
    '.tz80-req{flex:none;max-width:720px;margin-top:clamp(10px,2dvh,24px);display:flex;gap:10px}.tz80-req input{flex:1;min-width:0;font-size:16px;padding:12px 16px;border-radius:999px;border:1px solid #333;background:rgba(0,0,0,.45);color:#fff;box-sizing:border-box}',
    '.tz80-req button{flex:none;padding:12px 20px;border-radius:999px;background:#ff7600;font-weight:800;color:#fff;border:0;cursor:pointer}',
    '#tz80-results{max-width:720px;color:#ddd;max-height:16dvh;overflow:auto}#tz80-results div{padding:8px 4px;border-bottom:1px solid #262626}',
    '#tz80-results button{margin-left:10px;padding:6px 12px;border-radius:999px;background:#ff7600;color:#fff;border:0;font-weight:700;cursor:pointer}',
    '.tz80-foot{flex:none;text-align:center;color:#ccc;padding:10px 16px 0;font-size:13px;margin:0}',
    /* Téléphone : tout tient sur un écran, comme une application */
    '@media(max-width:820px){',
    '.tz80-wrap{padding:10px 12px calc(8px + env(safe-area-inset-bottom))}',
    '.tz80-head{padding:0 0 8px}.tz80-head img{width:min(210px,58vw);max-height:7dvh}.tz80-close{width:38px;height:38px;font-size:17px}',
    '.tz80-card{padding:14px 16px 12px;border-radius:20px}',
    '.tz80-grid{grid-template-columns:1.18fr .82fr;gap:12px}',
    '.tz80-badge{padding:5px 10px;font-size:10px;letter-spacing:.18em}',
    '.tz80-h{margin-top:10px}.tz80-retour{font-size:clamp(27px,4.4dvh,38px)}.tz80-le{font-size:clamp(44px,7.4dvh,64px)}',
    '.tz80-sub{margin-top:7px;font-size:13px}.tz80-now{margin-top:7px;font-size:12.5px;min-height:16px}',
    '.tz80-progress{margin-top:14px}.tz80-times{font-size:11px;margin-top:6px}',
    '.tz80-controls{gap:15px;margin-top:12px;justify-content:space-between}.tz80-controls button{font-size:20px;padding:2px}',
    '.tz80-play{width:clamp(56px,8.4dvh,72px);height:clamp(56px,8.4dvh,72px);font-size:27px!important}',
    '.tz80-cassette{height:min(30dvh,260px);border-radius:14px}',
    '.tz80-volume{gap:8px;margin-top:10px;padding:0 2px;font-size:14px}',
    '.tz80-bottom{margin-top:14px}.tz80-bottom div{padding:2px 7px}.tz80-bottom strong{font-size:9.5px}.tz80-bottom small{font-size:9.5px;margin-top:2px}',
    '.tz80-req{margin-top:12px;gap:8px}.tz80-req input{padding:10px 13px}.tz80-req button{padding:10px 14px;font-size:13.5px}',
    '.tz80-foot{padding-top:8px;font-size:11px}',
    '#tz80-tab{font-size:15px;padding:15px 14px}}',
    /* Petits écrans / hauteur réduite : on resserre encore */
    '@media(max-width:820px) and (max-height:700px){',
    '.tz80-cassette{height:min(24dvh,190px)}.tz80-le{font-size:clamp(40px,6.8dvh,52px)}.tz80-retour{font-size:clamp(24px,4dvh,32px)}',
    '.tz80-play{width:54px;height:54px}.tz80-bottom{display:none}.tz80-foot{display:none}}'
  ].join('');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var wrap = document.createElement('div');
  wrap.id = 'tz80-tabwrap';
  var tab = document.createElement('button');
  tab.id = 'tz80-tab';
  tab.type = 'button';
  tab.innerHTML = '▶ Retour vers <b>LE 80’s</b> <small>Le meilleur des années 80 | Non-stop</small>';
  tab.setAttribute('aria-label', 'Ouvrir le lecteur Retour vers LE 80’s');
  wrap.appendChild(tab);

  /* Emplacement demandé par Freddy : entre le bloc Infos/Météo/Horoscope
     et la section « Écoutez Technorizon partout », dans la page. */
  function placeTab() {
    var btns = document.querySelectorAll('button,a');
    for (var i = 0; i < btns.length; i++) {
      if (/Demandes/.test(btns[i].textContent || '') && !/Retour/.test(btns[i].textContent || '')) {
        var row = btns[i].parentElement;
        if (row && row.parentNode) { row.parentNode.insertBefore(wrap, row.nextSibling); return; }
      }
    }
    var platforms = document.querySelector('.tz-platforms');
    if (platforms && platforms.parentNode) {
      platforms.parentNode.insertBefore(wrap, platforms);
      return true;
    }
    var grid = document.querySelector('.v2-grid');
    if (grid && grid.parentNode) {
      grid.parentNode.insertBefore(wrap, grid.nextSibling);
      return true;
    }
    return false;
  }
  if (!placeTab()) {
    var tries = 0;
    var iv = setInterval(function () {
      if (placeTab() || ++tries > 40) {
        clearInterval(iv);
        if (!wrap.parentNode) document.body.appendChild(wrap);
      }
    }, 250);
    document.addEventListener('DOMContentLoaded', placeTab);
  }

  var ov = document.createElement('div');
  ov.id = 'tz80-overlay';
  ov.innerHTML =
    '<div class="tz80-wrap"><div class="tz80-head">' +
    '<img src="media-generation-logo-horizontal-fond-noir-pur-0-1e7b0b09-1047-4363-9799-11c0712b3390.webp" alt="Technorizon.fr — La musique sans frontières">' +
    '<button class="tz80-close" id="tz80-close" aria-label="Fermer">✕</button></div>' +
   '<p   style="color:#ff1a1a;text-align:center;font-weight:800;letter-spacing:.08em;margin:4p   x8p x   10px;font-size:15px;line-height:1.25;position:relative;z-index:2;margin-top:-10px;margin-bottom:4px">EN&nbsp;COURS&nbsp;DE&nbsp;DEVELOPPEMENT</p><section class="tz80-card"><div class="tz80-grid"><div>' +
    '<span class="tz80-badge"><i></i>EN DIRECT</span>' +
    '<h2 class="tz80-h"><span class="tz80-retour">Retour vers</span><span class="tz80-le">LE 80’s</span></h2>' +
    '<div class="tz80-sub">Le meilleur des années 80 <span>| Non-stop</span></div>' +
    '<div class="tz80-now" id="tz80-now">Bientôt en direct</div>' +
    '<div class="tz80-progress"><div class="tz80-track"><div class="tz80-fill" id="tz80-fill"></div></div>' +
    '<div class="tz80-times"><span id="tz80-elapsed">00:00</span><span id="tz80-remain">- 00:00</span></div></div>' +
    '<div class="tz80-controls"><button aria-label="Aléatoire">⇄</button><button aria-label="Précédent">⏮</button>' +
    '<button class="tz80-play" id="tz80-play" aria-label="Lecture">▶</button>' +
    '<button aria-label="Suivant">⏭</button><button aria-label="Répéter">↻</button></div></div>' +
    '<div class="tz80-visual"><img class="tz80-cassette" src="2E7EF0CC-762F-47E3-8F98-C71B72A159B5-photo-0E3DCC0F-F7BD-4FBD-8161-1FFC9C920048.jpg" alt="Cassette orange avec casque">' +
    '<div class="tz80-volume"><span>🔊</span><input id="tz80-vol" type="range" min="0" max="1" step="0.01" value="0.9" aria-label="Volume"><span>♡</span></div></div></div>' +
    '<div class="tz80-bottom"><div><strong>TECHNORIZON.FR</strong><small>Qualité 96 kbps</small></div>' +
    '<div><strong>FLUX AUDIO</strong><small>Stéréo • 44,1 kHz</small></div>' +
    '<div><strong>PARTAGER</strong><small>Écouter partout</small></div></div>' +
    '<div class="tz80-req"><input id="tz80-q" placeholder="Demander un titre 80’s…" autocomplete="off">' +
    '<button id="tz80-search" type="button">Rechercher</button></div><div id="tz80-results"></div>' +
    '</section><p class="tz80-foot">© 2026 | TECHNORIZON.FR • La musique sans frontières</p></div>';
  document.body.appendChild(ov);

  var audio = new Audio();
  audio.preload = 'none';
  document.addEventListener('play', function (e) { if (e.target !== audio && !audio.paused) audio.pause(); }, true);
  var play = ov.querySelector('#tz80-play');
  var now = ov.querySelector('#tz80-now');

  function pauseOthers() {
    document.querySelectorAll('audio').forEach(function (a) {
      if (a !== audio && !a.paused) a.pause();
    });
  }
  tab.onclick = function () {
    ov.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    refresh();
  };
  ov.querySelector('#tz80-close').onclick = function () {
    ov.classList.remove('open');
    document.documentElement.style.overflow = '';
  };
  play.onclick = function () {
    if (audio.paused) {
      pauseOthers();
      audio.src = STREAM + '?t=' + Date.now();
      audio.play().then(function () {
        play.textContent = '❚❚';
        if ('mediaSession' in navigator) {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: now.textContent || 'Retour vers LE 80’s',
            artist: 'Retour vers LE 80’s • Technorizon.fr',
            artwork: [{ src: '2E7EF0CC-762F-47E3-8F98-C71B72A159B5-photo-0E3DCC0F-F7BD-4FBD-8161-1FFC9C920048.jpg', sizes: '512x512', type: 'image/jpeg' }]
          });
        }
      }).catch(function () { now.textContent = 'Flux bientôt disponible'; });
    } else {
      audio.pause();
      play.textContent = '▶';
    }
  };
  ov.querySelector('#tz80-vol').oninput = function (e) { audio.volume = e.target.value; };

  function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function refresh() {
    fetch(NOW, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      var np = d.now_playing || {};
      now.textContent = (np.song && np.song.text) || 'Bientôt en direct';
      if (np.duration) {
        ov.querySelector('#tz80-elapsed').textContent = fmt(np.elapsed);
        ov.querySelector('#tz80-remain').textContent = '- ' + fmt(np.duration - np.elapsed);
        ov.querySelector('#tz80-fill').style.width = Math.min(100, np.elapsed / np.duration * 100) + '%';
      }
    }).catch(function () { now.textContent = 'Bientôt en direct'; });
  }
  refresh();
  setInterval(refresh, 10000);

  ov.querySelector('#tz80-search').onclick = function () {
    var q = ov.querySelector('#tz80-q').value.trim().toLowerCase();
    var box = ov.querySelector('#tz80-results');
    box.innerHTML = '<div>Recherche…</div>';
    fetch(REQ).then(function (r) { return r.json(); }).then(function (list) {
      var hits = (Array.isArray(list) ? list : []).filter(function (x) {
        return JSON.stringify(x).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 20);
      box.innerHTML = hits.length ? '' : '<div>Aucun titre trouvé pour le moment.</div>';
      hits.forEach(function (x) {
        var row = document.createElement('div');
        row.textContent = (x.song && x.song.text) || 'Titre 80’s';
        if (x.request_id) {
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = 'Demander';
          b.onclick = function () {
            fetch(REQ + '/' + encodeURIComponent(x.request_id), { method: 'POST' })
              .then(function () { b.textContent = 'Demandé ✓'; b.disabled = true; })
              .catch(function () { b.textContent = 'Réessayer'; });
          };
          row.appendChild(b);
        }
        box.appendChild(row);
      });
    }).catch(function () { box.innerHTML = '<div>Titres à la demande bientôt disponibles.</div>'; });
  };
})();

/* Correctif d'après la capture de Freddy :
   - © collé à « By Technorizon.fr » (et non isolé à droite) ;
   - cassette + casque recadrés, sans le menu Accueil / Programmes / Écouter
     de la capture d'écran utilisée jusqu'ici : on affiche le visuel déjà
     recadré retour-80s-cassette.jpg, en entier (object-fit:contain) ;
   - « LE 80's » sur une seule ligne (taille liée à la largeur, nowrap) ;
   - lecteur complet sur mobile : hauteur 100dvh, zones compressibles,
     aucun élément coupé ni défilement. */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.id = 'tz80-correctif-capture';
  s.textContent = [
    '.tz80-head{position:relative!important}',
    '.tz80-head::after{content:"©"!important;position:absolute!important;left:66%!important;right:auto!important;bottom:29%!important;top:auto!important;font-size:13px!important;line-height:1!important;color:#fff!important;text-shadow:0 1px 6px rgba(0,0,0,.8)!important}',
    '.tz80-cassette img{content:url("retour-80s-cassette.jpg")!important;object-fit:contain!important;object-position:center!important;transform:none!important}',
    '.tz80-h{white-space:nowrap!important}',
    ".tz80-le{display:inline!important;white-space:nowrap!important;font-size:clamp(38px,12.5vw,64px)!important}",
    '@media (max-width:640px){',
    '  .tz80-wrap{height:100dvh!important;max-height:100dvh!important;overflow:hidden!important;box-sizing:border-box!important;padding:8px 14px calc(8px + env(safe-area-inset-bottom))!important;gap:6px!important}',
    '  .tz80-wrap>*{min-height:0!important}',
    '  .tz80-head{flex:0 1 auto!important}',
    '  .tz80-head img{height:min(12dvh,110px)!important}',
    '  .tz80-cassette{flex:1 1 auto!important;min-height:0!important;width:100%!important;display:flex!important;align-items:center!important;justify-content:center!important}',
    '  .tz80-cassette img{width:auto!important;max-width:100%!important;height:100%!important;max-height:34dvh!important;margin:0 auto!important;display:block!important}',
    '  .tz80-retour{font-size:clamp(19px,5.8vw,28px)!important;white-space:nowrap!important}',
    '  .tz80-controls,.tz80-vol{flex:0 0 auto!important}',
    '}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(s);
  function recadrer() {
    document.querySelectorAll('.tz80-cassette img').forEach(function (im) {
      if (!/retour-80s-cassette\.jpg/.test(im.getAttribute('src') || '')) {
        im.setAttribute('src', 'retour-80s-cassette.jpg');
      }
    });
  }
  recadrer();
  new MutationObserver(recadrer).observe(document.documentElement, { childList: true, subtree: true });
})();
/* Ajustement vérifié en ligne : la cassette est img.tz80-cassette
   (dans .tz80-visual) et le © descend contre « By Technorizon.fr ». */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.textContent = [
    '.tz80-head::after{left:66%!important;bottom:13%!important}',
    'img.tz80-cassette{content:url("retour-80s-cassette.jpg")!important;object-fit:contain!important;object-position:center!important;transform:none!important}',
    '@media (max-width:640px){',
    '  .tz80-visual{flex:1 1 auto!important;min-height:0!important;width:100%!important;display:flex!important;align-items:center!important;justify-content:center!important}',
    '  img.tz80-cassette{width:auto!important;max-width:100%!important;height:100%!important;max-height:34dvh!important;margin:0 auto!important;display:block!important}',
    '}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(s);
  function recadrer() {
    document.querySelectorAll('img.tz80-cassette').forEach(function (im) {
      if (!/retour-80s-cassette\.jpg/.test(im.getAttribute('src') || '')) {
        im.setAttribute('src', 'retour-80s-cassette.jpg');
      }
    });
  }
  recadrer();
  new MutationObserver(recadrer).observe(document.documentElement, { childList: true, subtree: true });
})();
/* Captures Freddy (suite) : cassette casque bien visible (grande, à droite),
   onglet 80's juste sous « Demander un titre » (titres à la demande /
   Demandes) et non plus entre Infos et Écoutez partout,
   © collé à droite de « By Technorizon.fr », sur la même ligne. */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.textContent = [
    '.tz80-head::after{left:64.8%!important;bottom:18.5%!important}',
    '.tz80-grid{grid-template-columns:1fr 1fr!important}',
    '.tz80-visual{display:flex!important;align-items:center!important;justify-content:center!important;min-height:0!important}',
    'img.tz80-cassette{width:100%!important;height:min(40dvh,340px)!important;max-height:none!important;object-fit:contain!important}',
    '#tz80-tabwrap{margin:14px auto 4px!important;width:100%!important;max-width:560px!important}',
    '@media (max-width:640px){',
    '  .tz80-grid{grid-template-columns:.92fr 1.08fr!important}',
    '  img.tz80-cassette{height:min(38dvh,320px)!important}',
    '}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(s);
  function deplacerOnglet() {
    var wrap = document.getElementById('tz80-tabwrap');
    if (!wrap) return;
    var cible = null;
    document.querySelectorAll('button,a').forEach(function (el) {
      if (!cible && /Demander un titre/.test(el.textContent || '')) cible = el;
    });
    if (!cible || !cible.parentNode) return;
    if (wrap.previousElementSibling !== cible) {
      cible.parentNode.insertBefore(wrap, cible.nextSibling);
    }
  }
  deplacerOnglet();
  new MutationObserver(deplacerOnglet).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(deplacerOnglet, 600);
})();
/* Cassette casque bien visible sur mobile : une seule colonne,
   grande image centrée sous le titre, lecteur toujours complet. */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.textContent = [
    '@media (max-width:640px){',
    '  .tz80-grid{grid-template-columns:1fr!important;gap:10px!important;align-items:start!important}',
    '  .tz80-visual{width:100%!important;display:flex!important;justify-content:center!important}',
    '  img.tz80-cassette{width:min(86vw,380px)!important;height:min(32dvh,300px)!important;max-height:300px!important;object-fit:contain!important}',
    '}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(s);
})();
/* © collé à droite de « By Technorizon.fr », même ligne. */
(function(){var s=document.createElement('style');s.textContent='.tz80-head::after{left:68.5%!important;bottom:18.5%!important}';(document.head||document.documentElement).appendChild(s);})();
/* © juste après « By Technorizon.fr », même ligne ; onglet ancré sous
   Demander un titre / Demandes (même quand elles sont suspendues). */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.textContent = '.tz80-head::after{left:71%!important;bottom:18.5%!important}';
  (document.head || document.documentElement).appendChild(s);
  function deplacer() {
    var wrap = document.getElementById('tz80-tabwrap');
    if (!wrap) return;
    var cible = null;
    document.querySelectorAll('button,a').forEach(function (el) {
      if (!cible && /Demander un titre|Demandes momentan/.test(el.textContent || '')) cible = el;
    });
    if (cible && cible.parentNode && wrap.previousElementSibling !== cible) {
      cible.parentNode.insertBefore(wrap, cible.nextSibling);
    }
  }
  deplacer();
  new MutationObserver(deplacer).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(deplacer, 600);
})();
/* Petit © en haut du logo retiré ; seul le pied © 2026 reste. */
(function(){var s=document.createElement('style');s.textContent='.tz80-head::after{content:none!important;display:none!important}';(document.head||document.documentElement).appendChild(s);})();
/* Indicateur temps du titre : progression écoulé/restant via l'API
   nowplaying (elapsed/duration), avancée chaque seconde entre deux
   relevés, resynchronisée toutes les 10 s et à la fin du titre. */
(function () {
  'use strict';
  var NOW = 'https://radio.technorizon.fr/api/nowplaying/retour_vers_le_80s';
  var baseElapsed = null, baseAt = 0, duration = 0, fetching = false;
  function fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function afficher() {
    if (baseElapsed === null || !duration) return;
    var elapsed = baseElapsed + (Date.now() - baseAt) / 1000;
    if (elapsed > duration) elapsed = duration;
    var restant = Math.max(0, duration - elapsed);
    document.querySelectorAll('.tz80-elapsed').forEach(function (el) { el.textContent = fmt(elapsed); });
    document.querySelectorAll('.tz80-remaining').forEach(function (el) { el.textContent = '-' + fmt(restant); });
    document.querySelectorAll('.tz80-progress-bar').forEach(function (el) {
      el.style.width = (duration ? (elapsed / duration) * 100 : 0) + '%';
    });
    if (restant <= 0.5) relever();
  }
  function relever() {
    if (fetching) return;
    fetching = true;
    fetch(NOW, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      var np = (d && d.now_playing) || {};
      if (typeof np.elapsed === 'number' && typeof np.duration === 'number' && np.duration > 0) {
        baseElapsed = np.elapsed;
        duration = np.duration;
        baseAt = Date.now();
        afficher();
      }
    }).catch(function () {}).finally(function () { fetching = false; });
  }
  relever();
  setInterval(afficher, 1000);
  setInterval(relever, 10000);
})();
/* « (sur technorizon.fr) » en petit sous Demander un titre ;
   Demander plus collé au lecteur Technorizon, espaces équilibrés
   entre Demander, l'onglet 80's et les émissions. */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.textContent = [
    '.tz-demande-btn{margin-top:14px!important;margin-bottom:0!important}',
    '.tz-demande-site{display:block;font-size:12px;font-weight:500;opacity:.75;margin-top:3px;letter-spacing:.02em}',
    '#tz80-tabwrap{margin:14px auto!important}',
    '#tz80-tabwrap + *{margin-top:0!important}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(s);
  function ajuster() {
    var btn = null;
    document.querySelectorAll('button,a').forEach(function (el) {
      if (!btn && /Demander un titre|Demandes momentan/.test(el.textContent || '')) btn = el;
    });
    if (!btn) return;
    btn.classList.add('tz-demande-btn');
    if (!btn.querySelector('.tz-demande-site')) {
      var petit = document.createElement('span');
      petit.className = 'tz-demande-site';
      petit.textContent = '(sur technorizon.fr)';
      btn.appendChild(petit);
    }
  }
  ajuster();
  new MutationObserver(ajuster).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(ajuster, 800);
})();
/* Barre de suivi du titre, robuste.
   Diagnostic : les éléments réels sont #tz80-elapsed, #tz80-remain et
   #tz80-fill (pas des classes) ; l'ancien suivi ne bougeait qu'au relevé
   API, d'où sauts et impression de reset.
   Ici : horloge locale monotone (jamais en arrière pour un même titre),
   avance toutes les 250 ms, resync API elapsed/duration toutes les 5 s
   corrigée en douceur (vitesse 0,7 à 1,5, aucun saut), reset seulement
   quand le titre change vraiment (played_at + id du morceau). */
(function () {
  'use strict';
  var NOW = 'https://radio.technorizon.fr/api/nowplaying/retour_vers_le_80s';
  var cle = null, duree = 0, affiche = 0, vitesse = 1;
  var dernierTick = Date.now(), dernierReleve = 0, enCours = false, sequence = 0;
  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function rendre() {
    if (!duree) return;
    var e = document.getElementById('tz80-elapsed');
    var r = document.getElementById('tz80-remain');
    var f = document.getElementById('tz80-fill');
    if (e) e.textContent = fmt(affiche);
    if (r) r.textContent = '-' + fmt(Math.max(0, duree - affiche));
    if (f) { f.style.transition = 'none'; f.style.width = Math.min(100, (affiche / duree) * 100) + '%'; }
  }
  function relever() {
    if (enCours) return;
    enCours = true;
    var monNumero = ++sequence;
    dernierReleve = Date.now();
    fetch(NOW + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (rep) { return rep.json(); })
      .then(function (d) {
        if (monNumero !== sequence) return;
        var np = (d && d.now_playing) || {};
        if (typeof np.elapsed !== 'number' || typeof np.duration !== 'number' || np.duration <= 0) return;
        var nouvelleCle = (np.played_at || '') + '|' + ((np.song && np.song.id) || '');
        if (nouvelleCle !== cle) {
          cle = nouvelleCle;
          duree = np.duration;
          affiche = Math.min(np.elapsed, duree);
          vitesse = 1;
        } else {
          duree = np.duration;
          var ecart = np.elapsed - affiche;
          vitesse = Math.max(0.7, Math.min(1.5, 1 + ecart / 10));
          if (affiche > duree) affiche = duree;
        }
        rendre();
      })
      .catch(function () {})
      .finally(function () { enCours = false; });
  }
  function tick() {
    var maintenant = Date.now();
    var dt = (maintenant - dernierTick) / 1000;
    dernierTick = maintenant;
    if (duree && affiche < duree) {
      affiche = Math.min(duree, affiche + dt * vitesse);
      rendre();
    }
    var restant = duree - affiche;
    if (maintenant - dernierReleve >= (restant <= 3 && duree ? 1000 : 5000)) relever();
  }
  relever();
  setInterval(tick, 250);
})();
/* Onglet Retour vers LE 80's en mini-lecteur noir/orange :
   cassette, titre en cours, play, EN DIRECT, barre de progression.
   Le clic (toute la carte) ouvre toujours le grand lecteur. */
(function () {
  'use strict';
  var NOW = 'https://radio.technorizon.fr/api/nowplaying/retour_vers_le_80s';
  var s = document.createElement('style');
  s.textContent = [
    '#tz80-tab{display:flex!important;align-items:center;gap:12px;text-align:left;background:radial-gradient(120% 160% at 0% 0%,#3a1c00 0%,#0a0a0a 55%)!important;border:1px solid rgba(255,122,0,.65)!important;border-radius:18px!important;padding:12px 14px!important;box-shadow:0 10px 28px rgba(255,106,0,.22)!important;color:#fff!important}',
    '.tz80-mini-img{width:62px;height:62px;flex:0 0 62px;border-radius:12px;object-fit:cover;border:1px solid rgba(255,140,0,.6)}',
    '.tz80-mini-main{flex:1 1 auto;min-width:0}',
    '.tz80-mini-top{display:flex;align-items:center;gap:8px;justify-content:space-between}',
    '.tz80-mini-name{font:800 15px Inter,system-ui,sans-serif;color:#ffb347;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.tz80-mini-live{flex:0 0 auto;background:#ff6a00;color:#fff;font:800 10px Inter,system-ui,sans-serif;letter-spacing:.08em;padding:3px 8px;border-radius:999px}',
    '.tz80-mini-title{font:600 13px Inter,system-ui,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:3px 0 8px}',
    '.tz80-mini-bar{height:5px;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden}',
    '.tz80-mini-fill{height:100%;width:0%;border-radius:99px;background:linear-gradient(90deg,#ff6a00,#ffb347)}',
    '.tz80-mini-times{display:flex;justify-content:space-between;font:600 11px Inter,system-ui,sans-serif;color:#ffcf9e;margin-top:4px}',
    '.tz80-mini-play{flex:0 0 46px;width:46px;height:46px;border-radius:50%;background:#ff6a00;color:#fff;display:flex;align-items:center;justify-content:center;font-size:19px;box-shadow:0 6px 18px rgba(255,106,0,.45)}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(s);
  function construire() {
    var tab = document.getElementById('tz80-tab');
    if (!tab || tab.querySelector('.tz80-mini-main')) return;
    tab.setAttribute('aria-label', "Ouvrir le lecteur Retour vers LE 80's");
    tab.innerHTML =
      '<img class="tz80-mini-img" src="retour-80s-cassette.jpg" alt="Cassette casque 80s">' +
      '<span class="tz80-mini-main">' +
        '<span class="tz80-mini-top"><span class="tz80-mini-name">Retour vers LE 80\'s</span><span class="tz80-mini-live">● EN DIRECT</span></span>' +
        '<span class="tz80-mini-title" style="display:block">Chargement du titre…</span>' +
        '<span class="tz80-mini-bar" style="display:block"><span class="tz80-mini-fill" style="display:block"></span></span>' +
        '<span class="tz80-mini-times"><span class="tz80-mini-elapsed">00:00</span><span class="tz80-mini-remain">-00:00</span></span>' +
      '</span>' +
      '<span class="tz80-mini-play" aria-hidden="true">▶</span>';
  }
  var cle = null, duree = 0, affiche = 0, vitesse = 1, titre = '';
  var dernierTick = Date.now(), dernierReleve = 0, enCours = false;
  function fmt(sec) { sec = Math.max(0, Math.floor(sec)); var m = Math.floor(sec / 60), x = sec % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function rendre() {
    construire();
    var t = document.querySelector('.tz80-mini-title');
    var f = document.querySelector('.tz80-mini-fill');
    var e = document.querySelector('.tz80-mini-elapsed');
    var r = document.querySelector('.tz80-mini-remain');
    if (t && titre) t.textContent = titre;
    if (f && duree) f.style.width = Math.min(100, (affiche / duree) * 100) + '%';
    if (e) e.textContent = fmt(affiche);
    if (r) r.textContent = '-' + fmt(Math.max(0, duree - affiche));
  }
  function relever() {
    if (enCours) return; enCours = true; dernierReleve = Date.now();
    fetch(NOW + '?t=' + Date.now(), { cache: 'no-store' }).then(function (rep) { return rep.json(); }).then(function (d) {
      var np = (d && d.now_playing) || {};
      var song = np.song || {};
      titre = song.text || ((song.artist || '') + (song.title ? ' - ' + song.title : ''));
      if (typeof np.elapsed === 'number' && typeof np.duration === 'number' && np.duration > 0) {
        var nouvelleCle = (np.played_at || '') + '|' + (song.id || '');
        if (nouvelleCle !== cle) { cle = nouvelleCle; duree = np.duration; affiche = Math.min(np.elapsed, duree); vitesse = 1; }
        else { duree = np.duration; vitesse = Math.max(0.7, Math.min(1.5, 1 + (np.elapsed - affiche) / 10)); }
      }
      rendre();
    }).catch(function () {}).finally(function () { enCours = false; });
  }
  function tick() {
    var maintenant = Date.now();
    var dt = (maintenant - dernierTick) / 1000; dernierTick = maintenant;
    if (duree && affiche < duree) affiche = Math.min(duree, affiche + dt * vitesse);
    rendre();
    if (maintenant - dernierReleve >= 5000) relever();
  }
  construire(); relever();
  setInterval(tick, 250);
})();
/* Mini-lecteur en ligne horizontale : cassette | infos | play. */
(function(){var s=document.createElement('style');s.textContent='#tz80-tab{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:12px!important;width:100%!important;box-sizing:border-box!important}.tz80-mini-img{margin:0!important}.tz80-mini-main{text-align:left!important}.tz80-mini-top{display:flex!important}.tz80-mini-times{display:flex!important}';(document.head||document.documentElement).appendChild(s);})();
/* Mini-lecteur synchronisé sur le grand lecteur (titre, temps, barre)
   et forcé en une ligne : cassette | infos | play. */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.textContent = '#tz80-tab{flex-wrap:nowrap!important}.tz80-mini-main{flex:1 1 0!important;min-width:0!important}.tz80-mini-play{margin:0!important}';
  (document.head || document.documentElement).appendChild(s);
  function sync() {
    var now = document.getElementById('tz80-now');
    var titre = document.querySelector('.tz80-mini-title');
    if (now && titre && now.textContent.trim()) titre.textContent = now.textContent.trim();
    var e = document.getElementById('tz80-elapsed'), me = document.querySelector('.tz80-mini-elapsed');
    var r = document.getElementById('tz80-remain'), mr = document.querySelector('.tz80-mini-remain');
    var f = document.getElementById('tz80-fill'), mf = document.querySelector('.tz80-mini-fill');
    if (e && me) me.textContent = e.textContent;
    if (r && mr) mr.textContent = r.textContent;
    if (f && mf) mf.style.width = f.style.width;
  }
  sync();
  setInterval(sync, 250);
})();
/* Fin de titre : si l'API reste à elapsed = duration en attendant le
   titre suivant, garder barre pleine et temps final, sans reset 00:00.
   Nom du mini-lecteur en entier à côté du badge EN DIRECT. */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.textContent = '.tz80-mini-name{font-size:13px!important}.tz80-mini-live{font-size:9px!important;padding:2px 6px!important}';
  (document.head || document.documentElement).appendChild(s);
  var NOW = 'https://radio.technorizon.fr/api/nowplaying/retour_vers_le_80s';
  var finDuree = 0;
  function fmt(sec) { sec = Math.max(0, Math.floor(sec)); var m = Math.floor(sec / 60), x = sec % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function relever() {
    fetch(NOW + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      var np = (d && d.now_playing) || {};
      finDuree = (typeof np.elapsed === 'number' && typeof np.duration === 'number' && np.duration > 0 && np.elapsed >= np.duration) ? np.duration : 0;
    }).catch(function () {});
  }
  function appliquer() {
    if (!finDuree) return;
    var e = document.getElementById('tz80-elapsed'), r = document.getElementById('tz80-remain'), f = document.getElementById('tz80-fill');
    if (e) e.textContent = fmt(finDuree);
    if (r) r.textContent = '-00:00';
    if (f) { f.style.transition = 'none'; f.style.width = '100%'; }
  }
  relever();
  setInterval(relever, 5000);
  setInterval(appliquer, 250);
})();
/* Mini-lecteur : nom en entier, cassette et play légèrement réduits. */
(function(){var s=document.createElement('style');s.textContent='#tz80-tab{gap:9px!important;padding:11px 12px!important}.tz80-mini-img{width:54px!important;height:54px!important;flex-basis:54px!important}.tz80-mini-play{width:40px!important;height:40px!important;flex-basis:40px!important;font-size:16px!important}.tz80-mini-name{font-size:12.5px!important}';(document.head||document.documentElement).appendChild(s);})();
;(function(){var s=document.createElement('style');s.textContent='.tz-demande-btn{margin-top:-22px!important}#tz80-tabwrap{margin-top:32px!important}';document.head.appendChild(s);})();
/* Grand lecteur 80s : carre cassette/casque remonte, texte bas Retour vers LE 80s */
(function(){var s=document.createElement('style');s.textContent='#tz80-overlay img.tz80-cassette{transform:translateY(-28px)!important}';document.head.appendChild(s);function t(){var e=document.querySelector('#tz80-overlay .tz80-bottom strong');if(e&&e.textContent!=="Retour vers LE 80's")e.textContent="Retour vers LE 80's";}t();setInterval(t,500);})();
(function(){var s=document.createElement('style');s.textContent='#tz80-overlay .tz80-cassette img{transform:translateY(-36px)!important}';document.head.appendChild(s);})();
(function(){function r(){document.querySelectorAll('#tz80-overlay .tz80-cassette img, #tz80-overlay img.tz80-cassette').forEach(function(i){i.style.setProperty('transform','translateY(-36px)','important');});}r();setInterval(r,500);})();
(function(){function r(){document.querySelectorAll('#tz80-overlay img.tz80-cassette').forEach(function(i){i.style.setProperty('margin-top','-36px','important');i.style.setProperty('object-position','center top','important');});}r();setInterval(r,500);})();
