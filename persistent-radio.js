(() => {
  'use strict';
  const audio = document.getElementById('v2-audio');
  const button = document.getElementById('v2-play');
  if (!audio || !button || window.technorizonRadio) return;

  // One transport for all five skins. Only this controller may play/load/pause.
  const KEY = 'technorizon-radio-playing';
  const delays = [2000, 5000, 10000, 20000, 30000];
  const STALL_MS = 15000, START_MS = 20000, HEALTHY_MS = 20000;
  const STREAM_URL = 'https://radio.technorizon.fr/listen/technorizon/radio.mp3';
  let wanted = false, blocked = false, pending = false, attempts = 0;
  let retry = null, generation = 0, resetNeeded = false;
  let lastTime = audio.currentTime, lastProgress = Date.now(), healthySince = null;
  let startedAt = 0, away = false, suspended = false;

  try { wanted = sessionStorage.getItem(KEY) === '1'; } catch (_) {}
  const visible = () => !away && !suspended && !document.hidden;
  const online = () => navigator.onLine !== false;
  function save() { try { sessionStorage.setItem(KEY, wanted ? '1' : '0'); } catch (_) {} }
  function cancelRetry() { if (retry !== null) clearTimeout(retry); retry = null; }
  function resetProgress() {
    lastTime = audio.currentTime;
    lastProgress = Date.now();
    healthySince = null;
  }
  function render() {
    const playing = !audio.paused && !audio.ended;
    button.innerHTML = playing
      ? '<span class="v2-player-icon v2-player-icon-pause"><i></i><i></i></span>'
      : '<span class="v2-player-icon v2-player-icon-play"></span>';
    button.setAttribute('aria-label', playing ? 'Pause' : 'Lecture');
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-busy', String(pending));
    try { if (navigator.mediaSession) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'; } catch (_) {}
  }
  function abortAttempt() {
    ++generation;
    pending = false;
    audio.pause();
  }
  function stop() {
    wanted = false;
    blocked = false;
    resetNeeded = true;
    attempts = 0;
    cancelRetry();
    abortAttempt();
    save();
    render();
  }
  function giveUp() {
    blocked = true;
    resetNeeded = true;
    cancelRetry();
    abortAttempt();
    render();
  }
  function scheduleRecovery(reload = false) {
    if (!wanted || blocked) return;
    resetNeeded ||= reload;
    healthySince = null;
    if (!visible() || !online() || pending || retry !== null) return;
    if (attempts >= delays.length) { giveUp(); return; }
    retry = setTimeout(() => {
      retry = null;
      if (!wanted || blocked || !visible() || !online() || pending) return;
      if (!resetNeeded && !audio.paused && !audio.ended && !audio.error) return;
      const reloadNow = (resetNeeded && attempts > 0) || !!audio.error || audio.ended;
      attempts++;
      start(reloadNow);
    }, delays[attempts]);
  }
  function start(reload = false) {
    if (!wanted || blocked || pending || suspended || away) return;
    cancelRetry();
    const token = ++generation;
    pending = true;
    startedAt = Date.now();
    resetNeeded = false;
    resetProgress();
    try {
      audio.muted = false;
      if (reload || audio.error || audio.ended) {
        // Fresh connection: iOS Safari can keep a dead buffered connection
        // on the same URL, so reconnect with a cache-busting query.
        audio.pause();
        audio.src = STREAM_URL + '?t=' + Date.now();
        audio.load();
      }
      const result = audio.play();
      render();
      Promise.resolve(result).then(() => {
        if (token !== generation) return;
        pending = false;
        if (!wanted) { audio.pause(); render(); return; }
        render();
        if (audio.paused || audio.ended) scheduleRecovery(true);
      }, error => failed(token, error));
    } catch (error) { failed(token, error); }
  }
  function failed(token, error) {
    if (token !== generation) return;
    pending = false;
    if (!wanted) return;
    // Autoplay restrictions require a user gesture. Do not give up for
    // good: keep the intent, show the honest paused state, and let the
    // next tap or foreground return retry from a fresh connection.
    if (error?.name === 'NotAllowedError') {
      blocked = true; resetNeeded = true; cancelRetry(); render(); return;
    }
    render();
    scheduleRecovery(true);
  }
  function play() {
    wanted = true;
    attempts = 0;
    blocked = false;
    save();
    cancelRetry();
    if (pending) {
      // A repeated Play while the first call is still pending is not a second connection.
      return;
    }
    const reload = resetNeeded || !!audio.error || audio.ended;
    if (reload || audio.paused) start(reload);
  }
  function toggle() {
    if (!audio.paused && !audio.ended) stop();
    else play();
  }

  // The music quiz deliberately uses a different audio element. Hold the
  // radio without forgetting intent until the quiz layer closes.
  function suspend() {
    if (suspended) return;
    suspended = true;
    cancelRetry();
    if (wanted) resetNeeded = true;
    abortAttempt();
    render();
  }
  function resume() {
    if (!suspended) return;
    suspended = false;
    foreground();
  }
  window.technorizonRadio = { play, stop, toggle, suspend, resume };
  button.onclick = toggle;
  audio.setAttribute('playsinline', '');
  audio.addEventListener('playing', () => {
    if (!wanted || blocked || away || suspended) { audio.pause(); return; }
    render();
  });
  audio.addEventListener('play', () => {
    if (!wanted || blocked || away || suspended) audio.pause();
    render();
  });
  audio.addEventListener('pause', () => {
    render();
    if (wanted && !pending && audio.paused) scheduleRecovery();
  });
  for (const event of ['ended', 'error']) {
    audio.addEventListener(event, () => {
      render();
      if (event === 'error' && !audio.error) return;
      if (event === 'ended' && !audio.ended) return;
      scheduleRecovery(true);
    });
  }

  // A stream may still report "playing" while no audio time advances.
  // Never reconnect merely because the browser emits a transient stalled/waiting event.
  function check() {
    if (!wanted || blocked || !visible() || !online()) return;
    const now = Date.now();
    if (pending) {
      if (now - startedAt >= START_MS) {
        abortAttempt();
        scheduleRecovery(true);
      }
      return;
    }
    if (audio.paused || audio.ended || audio.error) {
      scheduleRecovery(!!audio.error || audio.ended);
      return;
    }
    if (audio.currentTime !== lastTime) {
      const elapsed = now - lastProgress;
      lastTime = audio.currentTime;
      lastProgress = now;
      // Buffering recovered on its own; don't cut a healthy stream to reconnect.
      if (retry !== null && !audio.error && !audio.ended) {
        cancelRetry();
        resetNeeded = false;
      }
      if (elapsed >= STALL_MS || audio.readyState < 2) healthySince = null;
      else {
        if (healthySince === null) healthySince = now;
        if (now - healthySince >= HEALTHY_MS) attempts = 0;
      }
    } else if (now - lastProgress >= STALL_MS) {
      scheduleRecovery(true);
    }
  }
  // Buffering signals grant grace instead of triggering a hard reconnect.
  for (const event of ['waiting', 'stalled']) {
    audio.addEventListener(event, () => { lastProgress = Date.now(); });
  }
  setInterval(check, 1000);

  function foreground() {
    if (!visible() || !wanted || !online()) return;
    if (blocked) { blocked = false; attempts = 0; }
    // Grant a newly foregrounded decoder time to resume before judging its progress.
    resetProgress();
    if (pending) check();
    else if (audio.paused || audio.ended || audio.error || resetNeeded)
      scheduleRecovery(!!audio.error || audio.ended);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelRetry(); return; }
    foreground();
  });
  window.addEventListener('focus', foreground);
  window.addEventListener('online', foreground);
  window.addEventListener('offline', () => { cancelRetry(); resetProgress(); });
  window.addEventListener('pagehide', () => {
    away = true;
    cancelRetry();
    // Prevent an old page from continuing to play after a real navigation.
    if (wanted) { resetNeeded = true; abortAttempt(); render(); }
  });
  window.addEventListener('pageshow', () => { away = false; foreground(); });
  window.addEventListener('technorizon-user-pause', stop);

  if (navigator.mediaSession) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: 'Technorizon.fr', artist: 'La musique sans frontières',
        album: 'Technorizon.fr',
        artwork: [{ src: '/ImageLogoFinal.png', sizes: '512x512', type: 'image/png' }]
      });
    } catch (_) {}
    for (const [action, handler] of [['play', play], ['pause', stop], ['stop', stop]]) {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch (_) {}
    }
  }
  render();
  foreground();
})();
// Écran verrouillé : titre en cours, nom de la radio et slogan conservés.
(() => { if (!('mediaSession' in navigator)) return; let current = ''; const update = async () => { try { const response = await fetch('/api/nowplaying/technorizon', { cache: 'no-store' }); if (!response.ok) return; const data = await response.json(); const song = data && data.now_playing && data.now_playing.song; const title = song ? ((song.artist && song.title) ? song.artist + ' - ' + song.title : (song.text || song.title || '')).trim() : ''; if (!title || title === current) return; current = title; navigator.mediaSession.metadata = new MediaMetadata({ title, artist: 'Technorizon.fr \u2022 La musique sans fronti\u00e8res', album: '', artwork: [{ src: '/ImageLogoFinal.png', sizes: '512x512', type: 'image/png' }] }); } catch (_) {} }; update(); setInterval(update, 10000);document.addEventListener('visibilitychange',update); })();

/* Sport : logo officiel Technorizon statique, onglet entre Météo et Horoscope, tous skins */
(function () {
  var LOGO = 'Logo-Officiel-Technorizon.jpg?v=20261230';
  function init() {
    document.querySelectorAll('nav, header, .v2-nav').forEach(function (nav) {
      var links = Array.from(nav.querySelectorAll('a'));
      var sport = links.find(function (a) { return /sports\.html/.test(a.getAttribute('href') || ''); });
      var horo = links.find(function (a) { return /horoscope|technoroscope/i.test(a.textContent || ''); });
      if (sport && horo && sport.parentElement === horo.parentElement) horo.parentElement.insertBefore(sport, horo);
      if (sport && !sport.querySelector('img.tz-sport-logo')) {
        var img = document.createElement('img');
        img.src = LOGO; img.alt = ''; img.className = 'tz-sport-logo tz-static-logo';
        img.style.cssText = 'width:38px;height:20px;object-fit:contain;border-radius:4px;vertical-align:-4px;margin-right:5px;animation:none!important';
        sport.prepend(img);
      }
    });
    if (/sports\.html/.test(location.pathname) && !document.getElementById('tz-sport-page-logo')) {
      var h = document.querySelector('h1');
      if (h) {
        var logo = document.createElement('img');
        logo.id = 'tz-sport-page-logo'; logo.src = LOGO;
        logo.alt = 'Logo officiel Technorizon';
        logo.className = 'tz-static-logo';
        logo.style.cssText = 'width:160px;height:84px;object-fit:contain;border-radius:12px;display:block;margin:0 auto 8px;animation:none!important';
        h.parentElement.insertBefore(logo, h);
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* Sport accueil : carte entre Météo et Technoroscope, logo officiel Technorizon statique */
(function () {
  function init() {
    var grid = document.querySelector('.v2-grid');
    if (!grid || document.getElementById('sport-card')) return;
    var horo = Array.from(grid.children).find(function (c) { return /TECHNOROSCOPE/i.test(c.textContent || ''); });
    var a = document.createElement('a');
    a.className = 'v2-card-link'; a.href = 'sports.html'; a.id = 'sport-card';
    a.innerHTML = '<article class="v2-card"><div class="v2-card-icon tz-static-logo" aria-hidden="true"><img src="Logo-Officiel-Technorizon.jpg?v=20261230" alt="" style="width:61px;height:61px;object-fit:contain;border-radius:10px;animation:none!important"></div><h2>Sport</h2><div class="v2-card-content" id="home-sport">Vos résultats sportifs</div><div class="v2-more">Voir tous les résultats →</div></article>';
    if (horo) grid.insertBefore(a, horo); else grid.appendChild(a);
    fetch('/api/sports?country=fr&sport=football').then(function (r) { return r.json(); }).then(function (d) {
      var e = (d.events || [])[0];
      var el = document.getElementById('home-sport');
      if (el) el.textContent = 'Vos résultats sportifs';
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* Jeux arcade : la musique ne doit pas s arreter. On neutralise la
   suspension demandee a l ouverture d un jeu, et on relance le lecteur
   apres une interruption du systeme ou au premier toucher. */
(function () {
  if (window.__tzRadioGames) return;
  window.__tzRadioGames = true;
  if (window.technorizonRadio) {
    window.technorizonRadio.suspend = function () {};
  }
  var audio = document.getElementById('v2-audio');
  if (!audio) return;
  var tries = 0;
  function wanted() {
    try { return sessionStorage.getItem('technorizon-radio-playing') === '1'; } catch (e) { return false; }
  }
  function resume() {
    if (!audio.paused || !wanted()) return;
    if (window.technorizonRadio && window.technorizonRadio.resume) {
      window.technorizonRadio.resume();
    } else {
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    }
  }
  audio.addEventListener('playing', function () { tries = 0; });
  audio.addEventListener('pause', function () {
    if (!wanted() || document.hidden || tries >= 5) return;
    tries += 1;
    setTimeout(resume, 700);
  });
  document.addEventListener('pointerdown', function (event) {
    if (event.target && event.target.closest && event.target.closest('#v2-play')) return;
    resume();
  }, true);
})();
(function () {
  var timer = setInterval(function () {
    if (window.technorizonRadio) {
      window.technorizonRadio.suspend = function () {};
      clearInterval(timer);
    }
  }, 200);
  setTimeout(function () { clearInterval(timer); }, 10000);
})();
/* 28/12/2026 - Onglet Jeux elargi, bandeau visible + logos officiels valides dans les petits onglets */
(function () {
  function init() {
    if (!document.getElementById('tz-jeux-logos')) {
      var s = document.createElement('style');
      s.id = 'tz-jeux-logos';
      s.textContent = [
        'a.tz-jeux-wide{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;min-width:84px;width:auto!important;padding:7px 12px!important;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#db2777)!important;color:#fff!important;font-weight:800;font-size:13px;letter-spacing:.06em;box-shadow:0 0 14px rgba(219,39,119,.55);text-decoration:none!important;white-space:nowrap;opacity:1!important;visibility:visible!important}',
        'button.tz-tab-logo{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:58px;padding:6px 4px!important}',
        'button.tz-tab-logo img.tz-official-logo{width:28px;height:28px;object-fit:cover;border-radius:8px;display:block}',
        '@media(max-width:480px){a.tz-jeux-wide{min-width:76px;padding:6px 9px!important;font-size:12px}button.tz-tab-logo{font-size:12px!important}}'
      ].join('\n');
      document.head.appendChild(s);
    }
    document.querySelectorAll('a[href$="jeux.html"]').forEach(function (a) {
      if (!a.closest('header,nav') && a.textContent.indexOf('\uD83C\uDFAE') === -1) return;
      a.classList.add('tz-jeux-wide');
      a.setAttribute('aria-label', 'Jeux');
      if (a.textContent.indexOf('JEUX') === -1) {
        var t = document.createElement('span');
        t.textContent = 'JEUX';
        a.appendChild(t);
      }
    });
    var logos = {
      'Infos': 'assets/promos/official-v1/infos.jpg',
      'M\u00e9t\u00e9o': 'assets/promos/official-v1/meteo.jpg',
      'Sport': 'Logo-Officiel-Technorizon.jpg?v=20261230',
      'Horoscope': 'assets/promos/official-v1/technoroscope.jpg',
      'Technoroscope': 'assets/promos/official-v1/technoroscope.jpg'
    };
    document.querySelectorAll('[role="tab"]').forEach(function (b) {
      var label = (b.textContent || '').trim();
      if (!logos[label] || b.querySelector('img.tz-official-logo')) return;
      var img = document.createElement('img');
      img.className = 'tz-official-logo';
      img.src = logos[label];
      img.alt = 'Logo officiel ' + label;
      img.loading = 'lazy';
      b.classList.add('tz-tab-logo');
      b.insertBefore(img, b.firstChild);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  setTimeout(init, 600);
  setTimeout(init, 1800);
})();
