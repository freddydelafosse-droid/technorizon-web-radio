// Infos Technorizon : infos nationales du pays d'écoute seulement
// (?country=BE, sinon géolocalisation IP du pays d'écoute).
// Aucune région, aucun département : ni Normandie, ni Charente, ni autre.
// Un éventuel ?region=... est ignoré. Sources nationales publiques fiables
// du pays. Si les flux échouent, liste vide plutôt qu'un autre pays.
const MAX_AGE_MS = 7 * 24 * 3600 * 1000;

const COUNTRIES = {
  fr: { name: 'France', feeds: [
    { name: 'franceinfo', place: 'France', url: 'https://www.franceinfo.fr/titres.rss' }
  ]},
  be: { name: 'Belgique', feeds: [
    { name: 'RTBF Info', place: 'Belgique', url: 'https://rss.rtbf.be/article/rss/rtbfinfo_homepage.xml' },
    { name: 'VRT NWS', place: 'Belgique', url: 'https://www.vrt.be/vrtnws/nl.rss.articles.xml' }
  ]},
  ch: { name: 'Suisse', feeds: [
    { name: 'RTS', place: 'Suisse', url: 'https://www.rts.ch/info/toute-info/rss/' },
    { name: 'Le Temps', place: 'Suisse', url: 'https://www.letemps.ch/articles.rss' }
  ]},
  lu: { name: 'Luxembourg', feeds: [
    { name: 'RTL Luxembourg', place: 'Luxembourg', url: 'https://www.rtl.lu/rss/news' }
  ]},
  ca: { name: 'Canada', feeds: [
    { name: 'Radio-Canada', place: 'Canada', url: 'https://ici.radio-canada.ca/rss/4159' }
  ]},
  gb: { name: 'Royaume-Uni', feeds: [
    { name: 'BBC News', place: 'Royaume-Uni', url: 'https://feeds.bbci.co.uk/news/uk/rss.xml' }
  ]},
  us: { name: 'États-Unis', feeds: [
    { name: 'NPR', place: 'États-Unis', url: 'https://feeds.npr.org/1001/rss.xml' }
  ]},
  de: { name: 'Allemagne', feeds: [
    { name: 'Tagesschau', place: 'Allemagne', url: 'https://www.tagesschau.de/xml/rss2' }
  ]},
  es: { name: 'Espagne', feeds: [
    { name: 'El País', place: 'Espagne', url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada' }
  ]},
  it: { name: 'Italie', feeds: [
    { name: 'ANSA', place: 'Italie', url: 'https://www.ansa.it/sito/ansait_rss.xml' }
  ]},
  pt: { name: 'Portugal', feeds: [
    { name: 'RTP', place: 'Portugal', url: 'https://www.rtp.pt/noticias/rss' }
  ]},
  nl: { name: 'Pays-Bas', feeds: [
    { name: 'NOS', place: 'Pays-Bas', url: 'https://feeds.nos.nl/nosnieuwsalgemeen' }
  ]},
  pl: { name: 'Pologne', feeds: [
    { name: 'Polsat News', place: 'Pologne', url: 'https://www.polsatnews.pl/rss' },
    { name: 'Interia', place: 'Pologne', url: 'https://wydarzenia.interia.pl/feed' }
  ]},
  jp: { name: 'Japon', feeds: [
    { name: 'The Japan Times', place: 'Japon', url: 'https://www.japantimes.co.jp/feed/' },
    { name: 'Asahi Shimbun', place: 'Japon', url: 'https://www.asahi.com/rss/asahi/newsheadlines.rdf' }
  ]},
  ma: { name: 'Maroc', feeds: [
    { name: 'Hespress', place: 'Maroc', url: 'https://fr.hespress.com/feed' }
  ]},
  sn: { name: 'Sénégal', feeds: [
    { name: 'APS', place: 'Sénégal', url: 'https://aps.sn/feed/' }
  ]}
};

function decodeEntities(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

function tag(block, name) {
  const m = block.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + name + '>', 'i'));
  return m ? decodeEntities(m[1]) : '';
}

function attr(block, name) {
  const m = block.match(new RegExp(name + '="([^"]+)"', 'i'));
  return m ? m[1].trim() : '';
}

function parseFeed(xml, feed) {
  const items = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const block of blocks) {
    const title = tag(block, 'title');
    if (!title) continue;
    let link = tag(block, 'link');
    if (!link || !/^https?:\/\//i.test(link)) {
      const linkTag = block.match(/<link[^>]*href="([^"]+)"/i);
      link = linkTag ? linkTag[1] : '';
    }
    const dateRaw = tag(block, 'pubDate') || tag(block, 'published') || tag(block, 'updated') || tag(block, 'dc:date');
    const time = dateRaw ? Date.parse(dateRaw) : NaN;
    const description = tag(block, 'description') || tag(block, 'summary');
    const image = attr(block, 'url');
    const category = tag(block, 'category');
    items.push({
      title,
      link,
      source: feed.name,
      place: feed.place,
      scope: 'national',
      category,
      summary: description.slice(0, 280),
      description: description.slice(0, 280),
      image: /^https?:\/\//i.test(image) && /\.(jpe?g|png|webp)(\?|$)/i.test(image) ? image : '',
      publishedAt: Number.isFinite(time) ? new Date(time).toISOString() : null,
      date: Number.isFinite(time) ? new Date(time).toISOString().slice(0, 10) : '',
      time: Number.isFinite(time) ? new Date(time).toISOString().slice(11, 16) : '',
      _time: Number.isFinite(time) ? time : 0
    });
  }
  return items;
}

async function loadFeed(feed) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(feed.url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'TechnorizonWebRadio/1.0 (+https://technorizon.fr)', Accept: 'application/rss+xml, application/xml, text/xml, */*' }
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseFeed(xml, feed).filter(x => !x._time || Date.now() - x._time <= MAX_AGE_MS);
  } catch (_) {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  const explicit = String((req.query && req.query.country) || '').trim().toLowerCase();
  const ipCountry = String(req.headers['x-vercel-ip-country'] || req.headers['cf-ipcountry'] || '').trim().toLowerCase();
  const code = explicit || ipCountry || 'fr';
  const country = COUNTRIES[code];
  const updatedAt = new Date().toISOString();
  // Pays explicite : identique pour tous, cachable au CDN. Sinon le pays
  // dépend de l'IP d'écoute : cache privé seulement.
  res.setHeader('Cache-Control', explicit
    ? 'public, s-maxage=300, stale-while-revalidate=600'
    : 'private, max-age=0, must-revalidate');
  if (!country) {
    return res.status(200).json({ updatedAt, country: code, countryName: code.toUpperCase(), scope: 'national', region: null, department: null, items: [] });
  }
  const results = await Promise.all(country.feeds.map(loadFeed));
  const seen = new Set();
  const items = results.flat()
    .sort((a, b) => b._time - a._time)
    .filter(i => {
      const key = i.title.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 24)
    .map(({ _time, ...item }) => item);
  return res.status(200).json({ updatedAt, country: code, countryName: country.name, scope: 'national', region: null, department: null, items });
};
