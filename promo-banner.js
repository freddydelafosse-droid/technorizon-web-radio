(() => {
  'use strict';
  const root = document.getElementById('tz-promo-banner');
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const stage = root.querySelector('.tz-promo-stage');
  const label = root.querySelector('.tz-promo-label');
  const controls = root.querySelector('.tz-promo-controls');
  const prev = root.querySelector('[data-promo-prev]');
  const next = root.querySelector('[data-promo-next]');
  const toggle = root.querySelector('[data-promo-toggle]');
  const interval = 8000;
  // Add a new partner or programme here, using a local optimised image.
  // Partners and programmes alternate; future sponsors share the partner slots.
  const partners = [
    {id:'eva-rouen', title:'EVA Rouen', url:'https://www.eva.gg/fr-FR/locations/rouen-76'}
  ];
  const programmes = [
    {id:'back-in-time-80', title:'Back in Time 80’s', days:[1], time:'18:00–20:00'},
    {id:'back-in-time-90', title:'Back in Time 90’s', days:[2], time:'18:00–20:00'},
    {id:'back-in-time-2000', title:'Back in Time 2000’s', days:[3], time:'18:00–20:00'},
    {id:'back-in-time-2010', title:'Back in Time 2010’s', days:[4], time:'18:00–20:00'},
    {id:'back-in-time-2020', title:'Back in Time 2020’s', days:[5], time:'18:00–20:00'},
    {id:'club', title:'Technorizon Club', days:[4,5], time:'20:00–00:00'},
    {id:'furax', title:'Technorizon Furax', days:[6], time:'20:00–00:00'},
    {id:'anthologie', title:'Technorizon Anthologie', portrait:true, subtitle:'80’s • 90’s • 2000’s • 2010’s • 2020’s'},
    {id:'back-in-time-mix', title:'Back in Time Mix', days:[0], time:'17:00–20:00'}
  ];
  const slides = [];
  for (let i=0; i<Math.max(partners.length,programmes.length); i++) {
    if (partners.length) slides.push(partners[i%partners.length]);
    if (programmes.length) slides.push(programmes[i%programmes.length]);
  }
  const translations = {
    fr:['Partenaire','Émission','Découvrir','Précédent','Suivant','Mettre en pause','Reprendre','Partenaires et émissions'],
    en:['Partner','Show','Discover','Previous','Next','Pause','Resume','Partners and shows'],
    de:['Partner','Sendung','Entdecken','Zurück','Weiter','Pausieren','Fortsetzen','Partner und Sendungen'],
    es:['Colaborador','Programa','Descubrir','Anterior','Siguiente','Pausar','Reanudar','Colaboradores y programas'],
    it:['Partner','Programma','Scopri','Precedente','Successivo','Pausa','Riprendi','Partner e programmi'],
    pt:['Parceiro','Programa','Descobrir','Anterior','Seguinte','Pausar','Retomar','Parceiros e programas'],
    nl:['Partner','Programma','Ontdekken','Vorige','Volgende','Pauzeren','Hervatten','Partners en programma’s'],
    pl:['Partner','Audycja','Odkryj','Poprzedni','Następny','Wstrzymaj','Wznów','Partnerzy i audycje'],
    ja:['パートナー','番組','詳細','前へ','次へ','一時停止','再開','パートナーと番組']
  };
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, hover = false, focus = false, timer, serial = 0, index = 0;
  let activeImage = stage.querySelector('img');
  const cache = new Map();
  if (activeImage) cache.set(slides[0].id, Promise.resolve(activeImage.src));
  const lang = () => document.documentElement.lang.split('-')[0];
  const strings = () => translations[lang()] || translations.en;
  function scheduleText(slide) {
    if (slide.subtitle) return slide.subtitle;
    if (!slide.days || !slide.time) return '';
    const weekdays = new Intl.DateTimeFormat(lang(),{weekday:'short',timeZone:'UTC'});
    const days = slide.days.map(day=>weekdays.format(new Date(Date.UTC(2026,0,4+day))));
    return days.join(' · ')+' · '+slide.time+' CET/CEST';
  }
  function updateLabels() {
    const t = strings(), slide = slides[index];
    root.setAttribute('aria-label',t[7]);
    label.textContent = slide.url ? t[0]+' · '+slide.title+' · '+t[2]+' ↗' : t[1]+' · '+slide.title;
    prev.setAttribute('aria-label',t[3]); prev.title=t[3];
    next.setAttribute('aria-label',t[4]); next.title=t[4];
    toggle.setAttribute('aria-label',paused?t[6]:t[5]); toggle.title=paused?t[6]:t[5];
    toggle.textContent=paused?'▶':'Ⅱ';
    const subtitle=stage.querySelector('.tz-promo-copy small');
    if(subtitle) subtitle.textContent=scheduleText(slide);
    const link=stage.querySelector('a');
    if(link) link.setAttribute('aria-label',t[2]+' '+slide.title+' — '+t[0]);
  }
  function load(slide) {
    if (!cache.has(slide.id)) {
      const promise=new Promise((resolve,reject)=>{
        const image=new Image();
        image.onload=()=>resolve(image.src);
        image.onerror=()=>reject(new Error('Unavailable promotion: '+slide.id));
        image.src='/assets/promos/'+slide.id+'.webp';
      });
      cache.set(slide.id,promise);
      promise.catch(()=>cache.delete(slide.id));
    }
    return cache.get(slide.id);
  }
  function arm() {
    clearTimeout(timer);
    if (!paused && !hover && !focus && !document.hidden) {
      timer=setTimeout(()=>show(index+1),interval);
    }
  }
  function preload() { load(slides[(index+1)%slides.length]).catch(()=>{}); }
  async function show(wanted) {
    clearTimeout(timer);
    const ticket=++serial;
    const target=(wanted+slides.length)%slides.length;
    const slide=slides[target];
    try {
      const src=await load(slide);
      if (ticket!==serial) return;
      const frame=document.createElement(slide.url?'a':'div');
      frame.className='tz-promo-frame'+(slide.url?'':' is-program')+(slide.portrait?' is-portrait':'');
      const img=document.createElement('img');
      img.src=src; img.alt=slide.url?slide.title:'';
      img.decoding='async';
      if(slide.url){
        frame.href=slide.url; frame.target='_blank'; frame.rel='noopener noreferrer sponsored';
        frame.append(img);
      }else{
        const art=document.createElement('div'); art.className='tz-promo-art'; art.append(img);
        const copy=document.createElement('div'); copy.className='tz-promo-copy';
        const title=document.createElement('strong'); title.textContent=slide.title;
        const sub=document.createElement('small'); sub.textContent=scheduleText(slide);
        copy.append(title); if(sub.textContent)copy.append(sub);
        frame.append(art,copy);
      }
      stage.replaceChildren(frame);
      index=target;
      updateLabels(); preload();
    }catch(error){ /* Keep previous valid visual if an asset cannot load. */ }
    if(ticket===serial)arm();
  }
  controls.hidden=false;
  prev.addEventListener('click',()=>show(index-1));
  next.addEventListener('click',()=>show(index+1));
  toggle.addEventListener('click',()=>{paused=!paused;updateLabels();arm();});
  stage.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hover=true;arm();}});
  stage.addEventListener('pointerleave',()=>{hover=false;arm();});
  stage.addEventListener('focusin',()=>{focus=true;arm();});
  stage.addEventListener('focusout',()=>{focus=false;arm();});
  document.addEventListener('visibilitychange',arm);
  window.addEventListener('technorizon-region-change',updateLabels);
  motion.addEventListener('change',()=>{paused=motion.matches;updateLabels();arm();});
  updateLabels(); preload(); arm();
})();
