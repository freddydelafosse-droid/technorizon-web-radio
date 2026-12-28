// Infos Technorizon selon le pays/région d'écoute (?country=BE, sinon géolocalisation IP).
// Chaque pays : sources publiques fiables du pays. Si les flux du pays échouent,
// on renvoie une liste vide plutôt qu'un autre pays.
const MAX_AGE_MS = 7 * 24 * 3600 * 1000;
// France : région d'écoute (géolocalisation IP Vercel, ou ?region=charente / ?region=NAQ pour tester),
// puis France entière. Aucune région imposée : en Charente on voit la Nouvelle-Aquitaine
// (département d'abord), en Normandie la Normandie, etc. Les autres pays sont inchangés.
const FR_REGIONS = {
  ARA: { name: 'Auvergne-Rhône-Alpes', slug: 'auvergne-rhone-alpes', depts: '01 03 07 15 26 38 42 43 63 69 73 74' },
  BFC: { name: 'Bourgogne-Franche-Comté', slug: 'bourgogne-franche-comte', depts: '21 25 39 58 70 71 89 90' },
  BRE: { name: 'Bretagne', slug: 'bretagne', depts: '22 29 35 56' },
  CVL: { name: 'Centre-Val de Loire', slug: 'centre-val-de-loire', depts: '18 28 36 37 41 45' },
  COR: { name: 'Corse', slug: 'corse', depts: '2A 2B' },
  GES: { name: 'Grand Est', slug: 'grand-est', depts: '08 10 51 52 54 55 57 67 68 88' },
  HDF: { name: 'Hauts-de-France', slug: 'hauts-de-france', depts: '02 59 60 62 80' },
  IDF: { name: 'Île-de-France', slug: 'paris-ile-de-france', depts: '75 77 78 91 92 93 94 95' },
  NAQ: { name: 'Nouvelle-Aquitaine', slug: 'nouvelle-aquitaine', depts: '16 17 19 23 24 33 40 47 64 79 86 87' },
  NOR: { name: 'Normandie', slug: 'normandie', depts: '14 27 50 61 76' },
  OCC: { name: 'Occitanie', slug: 'occitanie', depts: '09 11 12 30 31 32 34 46 48 65 66 81 82' },
  PDL: { name: 'Pays de la Loire', slug: 'pays-de-la-loire', depts: '44 49 53 72 85' },
  PAC: { name: "Provence-Alpes-Côte d'Azur", slug: 'provence-alpes-cote-d-azur', depts: '04 05 06 13 83 84' }
};
// Anciens codes région INSEE parfois renvoyés à la place des codes ISO 3166-2.
const FR_REGION_ALIASES = { '84': 'ARA', '27': 'BFC', '53': 'BRE', '24': 'CVL', '94': 'COR', '20R': 'COR', '44': 'GES', '32': 'HDF', '11': 'IDF', '75': 'NAQ', '28': 'NOR', '76': 'OCC', '52': 'PDL', '93': 'PAC' };
const FR_DEPT_NAMES = Object.fromEntries(('01:Ain|02:Aisne|03:Allier|04:Alpes-de-Haute-Provence|05:Hautes-Alpes|06:Alpes-Maritimes|07:Ardèche|08:Ardennes|09:Ariège|10:Aube|11:Aude|12:Aveyron|13:Bouches-du-Rhône|14:Calvados|15:Cantal|16:Charente|17:Charente-Maritime|18:Cher|19:Corrèze|21:Côte-d-Or|22:Côtes-d-Armor|23:Creuse|24:Dordogne|25:Doubs|26:Drôme|27:Eure|28:Eure-et-Loir|29:Finistère|30:Gard|31:Haute-Garonne|32:Gers|33:Gironde|34:Hérault|35:Ille-et-Vilaine|36:Indre|37:Indre-et-Loire|38:Isère|39:Jura|40:Landes|41:Loir-et-Cher|42:Loire|43:Haute-Loire|44:Loire-Atlantique|45:Loiret|46:Lot|47:Lot-et-Garonne|48:Lozère|49:Maine-et-Loire|50:Manche|51:Marne|52:Haute-Marne|53:Mayenne|54:Meurthe-et-Moselle|55:Meuse|56:Morbihan|57:Moselle|58:Nièvre|59:Nord|60:Oise|61:Orne|62:Pas-de-Calais|63:Puy-de-Dôme|64:Pyrénées-Atlantiques|65:Hautes-Pyrénées|66:Pyrénées-Orientales|67:Bas-Rhin|68:Haut-Rhin|69:Rhône|70:Haute-Saône|71:Saône-et-Loire|72:Sarthe|73:Savoie|74:Haute-Savoie|75:Paris|76:Seine-Maritime|77:Seine-et-Marne|78:Yvelines|79:Deux-Sèvres|80:Somme|81:Tarn|82:Tarn-et-Garonne|83:Var|84:Vaucluse|85:Vendée|86:Vienne|87:Haute-Vienne|88:Vosges|89:Yonne|90:Territoire de Belfort|91:Essonne|92:Hauts-de-Seine|93:Seine-Saint-Denis|94:Val-de-Marne|95:Val-d-Oise|2A:Corse-du-Sud|2B:Haute-Corse').split('|').map(s => s.split(':')));
const frNorm = s => String(s || '').normalize('NFD').split('').filter(c => c.charCodeAt(0) < 768 || c.charCodeAt(0) > 879).join('').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function frRegionByDept(dept) {
  for (const [code, r] of Object.entries(FR_REGIONS)) if (r.depts.split(' ').includes(dept)) return { code, ...r };
  return null;
}
function frenchRegion(req) {
  const q = String((req.query && req.query.region) || '').trim();
  let dept = '', found = null;
  if (q) {
    const code = q.toUpperCase(), n = frNorm(q);
    if (FR_REGIONS[code]) found = { code, ...FR_REGIONS[code] };
    else if (/^([0-9]{2}|2[AB])$/i.test(q)) dept = code;
    else {
      for (const [c, r] of Object.entries(FR_REGIONS)) if (r.slug === n || frNorm(r.name) === n) found = { code: c, ...r };
      if (!found) for (const [d, name] of Object.entries(FR_DEPT_NAMES)) if (frNorm(name) === n) dept = d;
    }
  } else {
    const ipCountry = String(req.headers['x-vercel-ip-country'] || req.headers['cf-ipcountry'] || '').trim().toUpperCase();
    if (ipCountry && ipCountry !== 'FR') return null;
    const postal = String(req.headers['x-vercel-ip-postal-code'] || '').trim();
    if (/^[0-9]{5}$/.test(postal)) dept = postal.startsWith('20') ? '2A' : postal.slice(0, 2);
    const rc = String(req.headers['x-vercel-ip-country-region'] || '').trim().toUpperCase();
    if (FR_REGIONS[rc]) found = { code: rc, ...FR_REGIONS[rc] };
    else if (FR_REGION_ALIASES[rc]) found = { code: FR_REGION_ALIASES[rc], ...FR_REGIONS[FR_REGION_ALIASES[rc]] };
    else for (const [c, r] of Object.entries(FR_REGIONS)) if (r.slug === frNorm(rc)) found = { code: c, ...r };
  }
  if (!found && dept) found = frRegionByDept(dept);
  if (!found) return null;
  if (dept && !found.depts.split(' ').includes(dept)) dept = '';
  return { ...found, dept, deptName: dept ? (FR_DEPT_NAMES[dept] || '') : '' };
}
const COUNTRIES = {
  fr: { name: 'France', feeds: [
    // France entière ; le flux de la région d'écoute est ajouté dynamiquement (voir frenchRegion).
    { name: 'France 3 Régions', place: 'France', url: 'https://france3-regions.franceinfo.fr/actu/rss' },
    { name: 'franceinfo', place: 'France', url: 'https://www.franceinfo.fr/titres.rss' }
  ]},
  be: { name: 'Belgique', feeds: [
    { name: 'RTBF', place: 'Belgique', url: 'https://rss.rtbf.be/article/rss/highlight_rtbf_info.xml' },
    { name: 'Le Soir', place: 'Belgique', url: 'https://www.lesoir.be/rss/3185/cible_principale' },
    { name: 'VRT NWS', place: 'Belgique', url: 'https://www.vrt.be/vrtnws/nl.rss.ah.xml' }
  ]},
  ch: { name: 'Suisse', feeds: [
    { name: 'RTS', place: 'Suisse', url: 'https://www.rts.ch/info/toute-info/?format=rss' },
    { name: 'SWI swissinfo', place: 'Suisse', url: 'https://www.swissinfo.ch/fre/rss' },
    { name: 'SRF', place: 'Suisse', url: 'https://www.srf.ch/news/bnf/rss/1646' }
  ]},
  gb: { name: 'Royaume-Uni', feeds: [
    { name: 'BBC News', place: 'Royaume-Uni', url: 'https://feeds.bbci.co.uk/news/rss.xml' },
    { name: 'The Guardian', place: 'Royaume-Uni', url: 'https://www.theguardian.com/uk/rss' }
  ]},
  us: { name: 'États-Unis', feeds: [
    { name: 'NPR', place: 'États-Unis', url: 'https://feeds.npr.org/1001/rss.xml' },
    { name: 'PBS NewsHour', place: 'États-Unis', url: 'https://www.pbs.org/newshour/feeds/rss/headlines' }
  ]},
  ca: { name: 'Canada', feeds: [
    { name: 'Radio-Canada', place: 'Canada', url: 'https://ici.radio-canada.ca/rss/4159' },
    { name: 'CBC News', place: 'Canada', url: 'https://www.cbc.ca/webfeed/rss/rss-topstories' }
  ]},
  de: { name: 'Allemagne', feeds: [
    { name: 'tagesschau', place: 'Allemagne', url: 'https://www.tagesschau.de/xml/rss2/' },
    { name: 'Deutsche Welle', place: 'Allemagne', url: 'https://rss.dw.com/rdf/rss-de-all' }
  ]},
  es: { name: 'Espagne', feeds: [
    { name: 'RTVE', place: 'Espagne', url: 'https://api2.rtve.es/rss/temas_noticias.xml' },
    { name: 'El País', place: 'Espagne', url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada' }
  ]},
  it: { name: 'Italie', feeds: [
    { name: 'ANSA', place: 'Italie', url: 'https://www.ansa.it/sito/ansait_rss.xml' },
    { name: 'RaiNews', place: 'Italie', url: 'https://www.rainews.it/rss/ultimora' }
  ]},
  pt: { name: 'Portugal', feeds: [
    { name: 'RTP Notícias', place: 'Portugal', url: 'https://www.rtp.pt/noticias/rss' },
    { name: 'Público', place: 'Portugal', url: 'https://www.publico.pt/api/list/ultimas' }
  ]},
  nl: { name: 'Pays-Bas', feeds: [
    { name: 'NOS', place: 'Pays-Bas', url: 'https://feeds.nos.nl/nosnieuwsalgemeen' },
    { name: 'NU.nl', place: 'Pays-Bas', url: 'https://www.nu.nl/rss/Algemeen' }
  ]},
  pl: { name: 'Pologne', feeds: [
    { name: 'RMF24', place: 'Pologne', url: 'https://www.rmf24.pl/feed' },
    { name: 'Onet Wiadomości', place: 'Pologne', url: 'https://wiadomosci.onet.pl/.feed' },
    { name: 'TVP Info', place: 'Pologne', url: 'https://www.tvp.info/rss/wiadomosci' }
  ]},
  jp: { name: 'Japon', feeds: [
    { name: 'NHK', place: 'Japon', url: 'https://www.nhk.or.jp/rss/news/cat0.xml' },
    { name: 'The Japan Times', place: 'Japon', url: 'https://www.japantimes.co.jp/feed/' }
  ]}
};
function decode(s = '') {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
function tag(item, name) {
  const m = item.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + name + '>', 'i'));
  return m ? decode(m[1]) : '';
}
function linkOf(item) {
  const direct = tag(item, 'link');
  if (/^https?:\/\//.test(direct)) return direct;
  const m = item.match(/<link[^>]+href=["']([^"']+)["']/i);
  return m ? m[1] : '';
}
function imageOf(item) {
  const m = item.match(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i)
    || item.match(/<enclosure[^>]+url=["']([^"']+)["']/i)
    || item.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? m[1] : '';
}
async function loadFeed(feed, countryName) {
  try {
    const r = await fetch(feed.url, { headers: { 'User-Agent': 'TechnorizonWebRadio/1.0 (+https://technorizon.fr)', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return [];
    const xml = await r.text();
    return xml.split(/<item[\s>]|<entry[\s>]/i).slice(1).map(chunk => {
      const title = tag(chunk, 'title');
      const link = linkOf(chunk);
      const rawDate = tag(chunk, 'pubDate') || tag(chunk, 'published') || tag(chunk, 'updated') || tag(chunk, 'dc:date');
      const date = rawDate ? new Date(rawDate) : null;
      const iso = date && !isNaN(date) ? date.toISOString() : '';
      const description = (tag(chunk, 'description') || tag(chunk, 'summary')).slice(0, 220);
      return { title, link, description, summary: description, publishedAt: iso, date: iso, time: iso,
        source: feed.name, place: feed.place, region: feed.place,
        countryName, category: tag(chunk, 'category') || 'Infos', image: imageOf(chunk) };
    }).filter(x => x.title && /^https?:\/\//.test(x.link) && x.publishedAt && Date.now() - Date.parse(x.publishedAt) < MAX_AGE_MS && Date.parse(x.publishedAt) < Date.now() + 3600000);
  } catch { return []; }
}
function requestedCountry(req) {
  let code = String((req.query && req.query.country) || '').trim().toLowerCase();
  if (code === 'uk') code = 'gb';
  if (code) return { code, explicit: true };
  const geo = String(req.headers['x-vercel-ip-country'] || req.headers['cf-ipcountry'] || '').trim().toLowerCase();
  return { code: geo === 'uk' ? 'gb' : (geo || 'fr'), explicit: false };
}
export default async function handler(req, res) {
  const { code, explicit } = requestedCountry(req);
  const country = COUNTRIES[code];
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', explicit && code !== 'fr' ? 'public, s-maxage=300, stale-while-revalidate=600' : 'private, no-store'); // France : dépend de la région d'écoute, jamais de cache partagé.
  if (!country) {
    return res.status(200).json({ updatedAt: new Date().toISOString(), country: code, countryName: code.toUpperCase(), items: [] });
  }
  const frRegion = code === 'fr' ? frenchRegion(req) : null;
  const feeds = frRegion ? [{ name: 'France 3 ' + frRegion.name, place: frRegion.name, url: 'https://france3-regions.franceinfo.fr/' + frRegion.slug + '/rss' }, ...country.feeds] : country.feeds;
  const lists = await Promise.all(feeds.map(f => loadFeed(f, country.name)));
  const seen = new Set();
  let items = lists.flat().filter(x => {
    const key = x.title.toLowerCase().replace(/[^a-z0-9à-ÿ]+/gi, ' ').trim();
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
  if (code === 'fr') {
    // Région d'écoute d'abord (département en tête), puis France entière.
    // Quotas par bloc : sinon un seul flux remplit les 10 infos affichées.
    const byDate = (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    const local = frRegion ? items.filter(x => x.place === frRegion.name) : [];
    const france = items.filter(x => !frRegion || x.place !== frRegion.name).sort(byDate);
    if (frRegion && frRegion.deptName) {
      const kw = frNorm(frRegion.deptName);
      const hit = x => frNorm(x.title + ' ' + x.description).includes(kw) ? 1 : 0;
      local.sort((a, b) => hit(b) - hit(a) || byDate(a, b));
    } else local.sort(byDate);
    items = frRegion ? [...local.slice(0, 5), ...france.slice(0, 5), ...local.slice(5, 12), ...france.slice(5, 12)] : france;
    if (items.length < 24) items.push(...local.slice(12), ...france.slice(12));
  } else {
    items.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  }
  res.status(200).json({ updatedAt: new Date().toISOString(), country: code, countryName: country.name, region: frRegion ? frRegion.name : null, department: frRegion ? (frRegion.deptName || null) : null, items: items.slice(0, 24) });
}
