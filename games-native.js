/* deploy-trigger: techno-blast-groups-v19 */
(() => {
  'use strict';
  if (window.__TECHNORIZON_GAMES_NATIVE__) return;
  window.__TECHNORIZON_GAMES_NATIVE__ = true;

  const originalTitle = document.title;
  const pages = {
    'infos.html': { page: 'infos', inlineScripts: true },
    'jeux.html': { page: 'gamezone', inlineScripts: true },
    'jeux-musicaux.html': { page: 'games', style: '/jeux.css?v=15', scripts: ['/jeux-data.js?v=3', '/jeux.js?v=20'] },
    'techno-arcade.html': { page: 'arcade', inlineScripts: true, version: 'arcade-v2-blast-live' },
    'techno-brick-preview.html': { page: 'brick', inlineScripts: true },
    'techno-blast-preview.html': { page: 'blast', inlineScripts: true },
    'a-propos.html': { page: 'about', scripts: ['/content-pages-i18n.js?v=1'] },
    'contact.html': { page: 'contact', scripts: ['/content-pages-i18n.js?v=1'] },
    'technoroscope.html': { page: 'technoroscope', scripts: ['/technoroscope-i18n.js?v=9'] },
    'dedicaces.html': { page: 'dedicaces', inlineScripts: true },
    'sports.html': { page: 'sports', inlineScripts: true },
  };
  let layer = null;
  let opening = false;
  let gameAudio = null;
  let temporaryStyles = [];

  const ensureStyle = href => new Promise(resolve => {
    const absolute = new URL(href, location.href).href;
    const existing = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .find(link => link.href === absolute);
    if (existing) {
      resolve();
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = resolve;
    link.onerror = resolve;
    document.head.appendChild(link);
    setTimeout(resolve, 2500);
  });

  const runScript = async path => {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Unable to load ${path}`);
    const source = await response.text();
    new Function(`${source}\n//# sourceURL=${path}`)();
  };

  const closePage = event => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation?.();
    }
    if (gameAudio) {
      gameAudio.pause();
      gameAudio.removeAttribute('src');
      gameAudio.load();
    }
    gameAudio = null;
    if (layer) layer.remove();
    temporaryStyles.forEach(style => style.remove());
    temporaryStyles = [];
    layer = null;
    opening = false;
    document.body.style.overflow = '';
    delete document.body.dataset.contentPage;
    delete window.langSelect;
    delete window.intro;
    delete window.back;
    delete window.title;
    delete window.sub;
    document.title = originalTitle;
    window.technorizonRadio?.resume();
  };

  const openPage = async path => {
    if (opening) return;
    const config = pages[path];
    if (layer) closePage();
    if (!config) return;
    opening = true;

    const region = localStorage.getItem('technorizon-region') ||
      (localStorage.getItem('technorizon-lang') === 'en' ? 'gb' : 'fr');
    localStorage.setItem('technorizon-content-region', region);
    if (config.page === 'games') localStorage.setItem('technorizon-games-lang', region);
    if (config.page === 'technoroscope') localStorage.setItem('technorizon-horoscope-lang', region);
    document.body.dataset.contentPage = config.page;

    layer = document.createElement('section');
    layer.className = 'tz-games-layer';
    layer.style.zIndex = '900';
    layer.setAttribute('aria-label', config.page === 'games' ? 'Jeux Technorizon' : 'Contenu Technorizon');
    layer.innerHTML = '<div class="tz-games-host"><p style="padding:70px 20px;text-align:center;color:#aebdcb;font-family:Arial,sans-serif">Chargement…</p></div>';
    if (['gamezone','games','arcade','brick','blast'].includes(config.page)) {
      layer.style.background = "linear-gradient(180deg,rgba(2,3,13,.10),rgba(2,3,13,.72) 48%,rgba(2,3,13,.94)),url('/Fond-Technorizon-V2.png.png') center top/cover no-repeat";
      layer.style.backgroundColor = '#020812';
    }
    document.body.appendChild(layer);
    document.body.style.overflow = 'hidden';
    const jayaFab = document.querySelector('.jaya-fab');
    const jayaPanel = document.querySelector('.jaya-panel');
    if (jayaFab) { jayaFab.style.setProperty('z-index','100001','important'); jayaFab.style.setProperty('display','block','important'); }
    if (jayaPanel) jayaPanel.style.setProperty('z-index','100001','important');

    try {
      const pageVersion = config.version || (path === 'jeux-musicaux.html' ? 'back-game-zone-2' : path === 'techno-blast-preview.html' ? 'blast-v18-groups-live' : '1');
      const tasks = [fetch(`/${path}?v=${pageVersion}`, { cache: 'no-store' })];
      if (config.style) tasks.push(ensureStyle(config.style));
      const [response] = await Promise.all(tasks);
      if (!response.ok) throw new Error('Content unavailable');
      const html = await response.text();
      const parsed = new DOMParser().parseFromString(html, 'text/html');
      const inlineScripts = [...parsed.scripts]
        .filter(script => !script.src)
        .map(script => script.textContent)
        .filter(Boolean);
      parsed.querySelectorAll('head style').forEach(sourceStyle => {
        const style = document.createElement('style');
        style.textContent = sourceStyle.textContent
          .replace(/html\s*,\s*body\s*\{/g, '.tz-games-host{')
          .replace(/(^|})\s*body\s*\{/g, '$1 .tz-games-host{');
        document.head.appendChild(style);
        temporaryStyles.push(style);
      });
      parsed.querySelectorAll('script').forEach(script => script.remove());
      const host = layer.querySelector('.tz-games-host');
      host.innerHTML = parsed.body.innerHTML;

      host.querySelectorAll('.games-home,.back,#back,a[href="/"],a[href="index.html"]').forEach(link => {
        const href = link.getAttribute('href');
        if (href === '/jeux.html' || href === 'jeux.html') return;
        link.addEventListener('click', closePage, { capture: true });
      });

      if (config.page === 'technoroscope') {
        window.langSelect = host.querySelector('#langSelect');
        window.intro = host.querySelector('#intro');
        window.back = host.querySelector('#back');
      }
      if (config.page === 'infos') {
        window.back = host.querySelector('#back');
        window.title = host.querySelector('#title');
        window.sub = host.querySelector('#sub');
      }
      for (const script of config.scripts || []) await runScript(script);
      if (config.inlineScripts) {
        for (const source of inlineScripts) new Function(source)();
      }

      gameAudio = config.page === 'games' ? host.querySelector('#blind-audio') : null;
      gameAudio?.addEventListener('play', () => {
        window.technorizonRadio?.suspend();
      });

    } catch (error) {
      const host = layer?.querySelector('.tz-games-host');
      if (host) host.innerHTML = '<p style="padding:70px 20px;text-align:center;color:#aebdcb;font-family:Arial,sans-serif">Contenu momentanément indisponible.</p>';
    } finally {
      opening = false;
    }
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    let url;
    try {
      url = new URL(link.href, location.href);
    } catch (_) {
      return;
    }
    if (url.origin !== location.origin) return;
    const path = url.pathname.split('/').pop();
    if (!pages[path]) return;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    openPage(path);
  }, true);
})();

/* Jeux arcade : ouverture en couche plein ecran, sans quitter la page
   qui contient le lecteur radio. La musique continue donc pendant le jeu,
   et le CSS du jeu reste isole (plus de decalage sur iPhone). */
(function () {
  if (window.__tzArcadeLayer) return;
  window.__tzArcadeLayer = true;
  var games = ['rythme-de-jaya.html', 'pluie-de-notes.html', 'memo-jaya.html', 'techno-blast-next.html', 'techno-spheres.html', 'techno-dodge-preview.html', 'techno-runner-preview.html', 'neon-breaker-preview.html'];
  var layer = null;
  function radioWanted() {
    try { return sessionStorage.getItem('technorizon-listening-return') === '1'; } catch (e) { return false; }
  }
  function resumeRadio() {
    var audio = document.getElementById('v2-audio');
    if (audio && audio.paused && radioWanted()) {
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    }
  }
  function close() {
    if (layer) layer.remove();
    layer = null;
    document.documentElement.style.overflow = '';
    resumeRadio();
  }
  function open(path) {
    close();
    resumeRadio();
    layer = document.createElement('div');
    layer.id = 'tz-arcade-layer';
    layer.style.cssText = 'position:fixed;inset:0;z-index:2147483001;background:#050510;width:100%;height:100dvh;overflow:hidden';
    var frame = document.createElement('iframe');
    frame.src = path;
    frame.title = 'Jeu Technorizon';
    frame.style.cssText = 'display:block;width:100%;height:100%;border:0;background:#050510';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '✕ Fermer';
    btn.setAttribute('aria-label', 'Fermer le jeu et revenir a l arcade');
    btn.style.cssText = 'position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);right:8px;z-index:2;border:1px solid rgba(255,255,255,.35);border-radius:999px;background:rgba(5,5,20,.82);color:#fff;font:700 13px system-ui,sans-serif;padding:8px 12px';
    btn.addEventListener('click', close);
    frame.addEventListener('load', function () {
      resumeRadio();
      try {
        var doc = frame.contentDocument;
        if (!doc) return;
        doc.addEventListener('pointerdown', resumeRadio, true);
        doc.addEventListener('click', function (ev) {
          var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
          if (!a) return;
          var target = (a.getAttribute('href') || '').split('/').pop().split('?')[0].split('#')[0];
          if (target === 'techno-arcade.html' || target === 'index.html' || target === 'jeux.html' || target === '') {
            ev.preventDefault();
            close();
          } else if (games.indexOf(target) !== -1) {
            ev.preventDefault();
            open(target);
          }
        }, true);
      } catch (e) {}
    });
    layer.appendChild(frame);
    layer.appendChild(btn);
    document.body.appendChild(layer);
    document.documentElement.style.overflow = 'hidden';
  }
  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    var url;
    try { url = new URL(link.href, location.href); } catch (e) { return; }
    if (url.origin !== location.origin) return;
    var path = url.pathname.split('/').pop();
    if (games.indexOf(path) === -1) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    open(path);
  }, true);
})();
