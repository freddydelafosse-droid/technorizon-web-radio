const { chromium } = require('playwright');
const fs = require('fs');
const path = require('node:path');
const signs = [['belier','♈'],['taureau','♉'],['gemeaux','♊'],['cancer','♋'],['lion','♌'],['vierge','♍'],['balance','♎'],['scorpion','♏'],['sagittaire','♐'],['capricorne','♑'],['verseau','♒'],['poissons','♓']];
(async () => {
 const browser=await chromium.launch({headless:true});
 try {
  const context=await browser.newContext({timezoneId:'Europe/Paris',locale:'fr-FR',viewport:{width:1250,height:1875},deviceScaleFactor:1});
  const page=await context.newPage();
  await page.goto('https://www.technorizon.fr/technoroscope.html',{waitUntil:'networkidle',timeout:60000});
  const rows=[];
  for (const [key,symbol] of signs) {
   await page.locator('[data-sign="'+key+'"]').click();
   const name=(await page.locator('.result-sign').innerText()).replace(symbol,'').trim();
   const text=(await page.locator('.result-summary').innerText()).trim();
   if (!name || text.length<40) throw new Error('Prévision manquante: '+key);
   rows.push({key,symbol,name,text});
  }
  const now=new Date();
  const iso=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const label=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now).toUpperCase();
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const jaya = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, '..', 'Jaya-officielle.jpg')).toString('base64');
  const globe = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '..', 'terre-logo-v2.png')).toString('base64');
  const html=`<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
   *{box-sizing:border-box}body{margin:0;background:#020817;color:white;font-family:Arial,sans-serif}
   .poster{width:1250px;height:1650px;padding:35px 30px;background:radial-gradient(ellipse at 80% 5%,#741258 0%,transparent 35%),radial-gradient(ellipse at 15% 70%,#053e7d 0%,transparent 48%),#020817;overflow:hidden}
   .brand{text-align:left;position:relative;z-index:2;font-weight:900;font-size:78px;letter-spacing:1px;color:#e9faff;text-shadow:0 0 14px #00cafa}.brand span{color:#ff2ec2}.slogan{text-align:left;position:relative;z-index:2;letter-spacing:9px;font-size:19px;margin-top:0;color:#c9deed}
   h1{text-align:left;position:relative;z-index:2;font-size:68px;margin:24px 0 0;background:linear-gradient(90deg,#00f2ff,#fff,#ff36c7);background-clip:text;color:transparent;letter-spacing:2px}
   .sub{text-align:left;position:relative;z-index:2;font-size:24px;letter-spacing:6px;font-weight:700;margin:0 0 18px}
   .date{margin:0 0 22px 170px;position:relative;z-index:2;width:max-content;padding:14px 30px;border:3px solid #fc2dce;border-radius:15px;box-shadow:0 0 16px #ff2cc9;font-size:29px;font-weight:bold}
   .jaya{position:absolute;right:32px;top:20px;width:320px;height:265px;object-fit:cover;object-position:center top;border-radius:24px;border:2px solid #f12dc8;box-shadow:0 0 20px #f12dc888;opacity:.95}.poster{position:relative}.grid{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);gap:12px;height:1080px}
   .cell{border:2px solid #03e9ff;border-radius:17px;padding:15px 13px;box-shadow:0 0 12px #00dafa66,inset 0 0 14px #e221a933;background:#040c22bb;overflow:hidden}
   .cell:nth-child(2n){border-color:#fa29c9;box-shadow:0 0 12px #e51aab77,inset 0 0 12px #0cefff33}
   .name{color:#10edff;font-weight:900;font-size:27px}.cell:nth-child(2n) .name{color:#ff64d4}
   .symbol{font-size:35px;vertical-align:middle;color:#fff;margin-right:8px}
   .text{font-size:17px;line-height:1.35;margin-top:11px;overflow-wrap:break-word}
   footer{text-align:center;margin-top:23px;font-size:40px;font-weight:900;color:#e4faff;-webkit-text-stroke:.45px}footer b{font-weight:inherit;color:#00eaff}
   
.poster{height:1875px;padding:38px 30px;background:radial-gradient(ellipse at 10% 12%,#063b85,transparent 34%),radial-gradient(ellipse at 95% 9%,#57074e,transparent 34%),radial-gradient(ellipse at 80% 95%,#400b68,transparent 36%),#020513}
.poster:before{content:"";position:absolute;inset:0;background-image:radial-gradient(circle,#fff 0 1px,transparent 2px),radial-gradient(circle,#28aaff 0 1px,transparent 2px);background-size:79px 113px,137px 89px;opacity:.35}
.horizon{position:absolute;top:18px;left:-100px;width:1450px;height:340px;border-radius:50%;border-top:5px solid #65f8ff;box-shadow:0 -8px 25px #008cff,0 -15px 50px #d000ff;background:radial-gradient(ellipse at 50% 0%,#124c9c,#020615 65%);opacity:.85}
.brand{text-align:center;font-size:94px;letter-spacing:-3px;margin-top:35px;color:#eafaff;text-shadow:0 3px 0 #738fa6,0 0 18px #00bfff}.brand span{display:inline-block;width:91px;height:91px;vertical-align:-13px;border-radius:50%;background:#06366a url('${globe}') center/cover;box-shadow:0 0 20px #00dfff;border:2px solid #65f8ff;color:transparent}.brand em{font-style:normal;color:#ff39d3}
.slogan{text-align:center;color:#72eaff;font-weight:700;letter-spacing:8px;margin-top:12px}
h1{font-size:76px;margin-top:42px;letter-spacing:0}.sub{font-size:24px;letter-spacing:5px}
.jaya{top:215px;right:30px;width:270px;height:235px;z-index:3;border:3px solid #ff52dc;box-shadow:0 0 25px #ff00d5,0 0 12px #00dfff}
.date{margin:0 0 28px 80px;border-color:#fff;box-shadow:0 0 12px #ff00cf,0 0 24px #00bfff;background:#030719}
.grid{position:relative;z-index:2;height:1110px;gap:15px}
.cell,.cell:nth-child(2n){border:2px solid #adfaff;background:linear-gradient(135deg,#04152cf5,#10051ef5);box-shadow:-3px 0 12px #00cfff,3px 0 12px #ff00c8,inset 0 0 15px #1266aa55;border-radius:22px;padding:15px}
.text{font-size:18px;line-height:1.32}.name{font-size:29px}.symbol{filter:drop-shadow(0 0 7px #00dfff)}
footer{position:relative;z-index:2;margin-top:28px;font-size:37px;line-height:1.15}footer b{display:block;font-size:58px;background:linear-gradient(90deg,#00eaff,#b5e9ff,#ff28cc);background-clip:text;color:transparent}
.bottom{position:relative;margin:20px auto 0;width:90%;height:100px;border-top:3px solid #81eaff;box-shadow:0 -7px 22px #00bfff88;text-align:center;font-size:65px;color:#fff;text-shadow:0 0 20px #ff00d4}
</style></head><body><div class="poster"><div class="horizon"></div><img class="jaya" src="${jaya}"><div class="brand">TECHN<span>O</span>RIZ<em>ON</em>.FR</div><div class="slogan">LA MUSIQUE SANS FRONTIÈRES</div><h1>TECHNOROSCOPE</h1><div class="sub">VOTRE HOROSCOPE DU JOUR</div><div class="date">${esc(label)}</div><div class="grid">${rows.map(r=>`<div class="cell"><div class="name"><span class="symbol">${r.symbol}</span>${esc(r.name.toUpperCase())}</div><div class="text">${esc(r.text)}</div></div>`).join('')}</div><footer>VOTRE HOROSCOPE COMPLET SUR <b>TECHNORIZON.FR</b></footer><div class="bottom">♫ ━━━━━ ◉ ━━━━━ ♫</div></div></body></html>`;
  const preview=await context.newPage();await preview.setContent(html);
  await preview.locator('.jaya').evaluate(img=>img.decode());
  const overflowing=await preview.locator('.cell').evaluateAll(els=>els.some(e=>e.scrollHeight>e.clientHeight+2));
  if(overflowing)throw new Error('Affiche tronquée : prévisions trop longues');
  await preview.locator('.poster').screenshot({path:'technoroscope-facebook.png'});
  fs.writeFileSync('technoroscope-facebook.json',JSON.stringify({date:iso,rows},null,2));
  console.log('Affiche générée pour '+iso+' avec '+rows.length+' signes');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
