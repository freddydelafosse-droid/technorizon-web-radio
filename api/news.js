// Infos Technorizon : Normandie d'abord, anciennes exclues, dates vérifiées.
const MAX_AGE_MS = 72 * 3600 * 1000;
// Limites de mots indispensables : « dimanche » ne doit pas valoir « Manche ».
const NORMANDIE = /\b(normandie|normand|normande|calvados|manche|orne|seine-maritime|caen|rouen|le havre|cherbourg|dieppe|evreux|évreux|alencon|alençon|lisieux|deauville|trouville|honfleur|granville|avranches|flers|vernon|louviers|bolbec|fecamp|fécamp|yvetot|bayeux|argentan|coutances|saint-lo|saint-lô|gisors|pont-audemer|bernay|elbeuf|quevilly|sotteville|mont-saint-michel|etretat|étretat|cabourg|ouistreham|courseulles|arromanches)\b/i;
const FEEDS = [
  { name: 'ICI Normandie', region: 'Normandie', url: 'https://www.ici.fr/rss/normandie-caen' },
  { name: 'ICI Normandie', region: 'Normandie', url: 'https://www.ici.fr/rss/normandie-rouen' },
  { name: 'France 3 Normandie', region: 'Normandie', url: 'https://france3-regions.franceinfo.fr/normandie/rss' },
  { name: 'France 3 Régions', region: '', url: 'https://france3-regions.franceinfo.fr/actu/rss' },
  { name: 'franceinfo', region: '', url: 'https://www.franceinfo.fr/titres.rss' },
];
function decode(s = '') {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/\s+/g, ' ').trim();
}
function tag(item, name) {
  const m = item.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + name + '>', 'i'));
  return m ? decode(m[1]) : '';
}
function imageOf(item) {
  const m = item.match(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i)
    || item.match(/<enclosure[^>]+url=["']([^"']+\.(?:jpe?g|png|webp)[^"']*)["']/i);
  return m ? m[1] : '';
}
async function loadFeed(feed) {
  const r = await fetch(feed.url, { headers: { 'User-Agent': 'Technorizon.fr infos' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(feed.url + ' ' + r.status);
  const xml = await r.text();
  const now = Date.now();
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map((m) => {
    const item = m[0];
    const title = tag(item, 'title');
    const link = tag(item, 'link');
    const description = tag(item, 'description');
    const ts = Date.parse(tag(item, 'pubDate') || tag(item, 'dc:date'));
    const normandie = feed.region === 'Normandie' || NORMANDIE.test(title + ' ' + description);
    return { title, link, description, source: feed.name, region: normandie ? 'Normandie' : '', normandie, ts, image: imageOf(item) };
  }).filter((a) => a.title && a.link && Number.isFinite(a.ts) && a.ts <= now + 3600000 && now - a.ts <= MAX_AGE_MS);
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=120');
  const settled = await Promise.allSettled(FEEDS.map(loadFeed));
  const seen = new Set();
  const all = settled.flatMap((s) => (s.status === 'fulfilled' ? s.value : []))
    .filter((a) => { const k = a.title.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  all.sort((a, b) => (b.normandie - a.normandie) || (b.ts - a.ts));
  const items = all.slice(0, 30).map((a) => ({
    title: a.title, link: a.link, description: a.description, source: a.source,
    region: a.region, image: a.image, date: new Date(a.ts).toISOString(),
    time: new Date(a.ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }),
  }));
  res.status(200).json({ items, updatedAt: new Date().toISOString(), normandieFirst: true, maxAgeHours: 72 });
}
