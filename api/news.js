// Infos Technorizon selon le pays/région d'écoute (?country=BE, sinon géolocalisation IP).
// Chaque pays : sources publiques fiables du pays. Hors France, jamais la Normandie :
// si les flux du pays échouent, on renvoie une liste vide plutôt qu'un autre pays.
const MAX_AGE_MS = 7 * 24 * 3600 * 1000;
const NORMANDIE = /\b(normandie|normand|normande|normands|rouen|caen|havre|cherbourg|dieppe|evreux|alencon|seine-maritime|calvados|manche|orne|eure)\b/i;
const COUNTRIES = {
  fr: { name: 'France', feeds: [
    { name: 'ICI Normandie (Caen)', place: 'Normandie', url: 'https://www.ici.fr/rss/normandie-caen' },
    { name: 'ICI Normandie (Rouen)', place: 'Normandie', url: 'https://www.ici.fr/rss/normandie-rouen' },
    { name: 'France 3 Normandie', place: 'Normandie', url: 'https://france3-regions.franceinfo.fr/normandie/rss' },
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
  res.setHeader('Cache-Control', explicit ? 'public, s-maxage=300, stale-while-revalidate=600' : 'private, no-store');
  if (!country) {
    return res.status(200).json({ updatedAt: new Date().toISOString(), country: code, countryName: code.toUpperCase(), items: [] });
  }
  const lists = await Promise.all(country.feeds.map(f => loadFeed(f, country.name)));
  const seen = new Set();
  let items = lists.flat().filter(x => {
    const key = x.title.toLowerCase().replace(/[^a-z0-9à-ÿ]+/gi, ' ').trim();
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
  if (code === 'fr') {
    items = items.map(x => ({ ...x, place: NORMANDIE.test(x.title + ' ' + x.description) ? 'Normandie' : x.place }));
    items.sort((a, b) => (b.place === 'Normandie') - (a.place === 'Normandie') || Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  } else {
    items.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  }
  res.status(200).json({ updatedAt: new Date().toISOString(), country: code, countryName: country.name, items: items.slice(0, 24) });
}
