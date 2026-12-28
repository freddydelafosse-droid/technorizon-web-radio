// Sport Technorizon : sources vérifiées, anciennes exclues, Normandie premier,
// classement à jour ou masqué (jamais de classement figé).
const DAY = 86400000;
const NORMANDIE = /le havre|havre ac|caen|rouen|quevilly|cherbourg|dieppe|evreux|évreux|alencon|alençon|granville|avranches|dieppe|lisieux|normand/i;
const countryNames = { fr: 'France', gb: 'England', es: 'Spain', de: 'Germany', it: 'Italy', pt: 'Portugal', us: 'United States' };
// espn = slug ESPN (source principale foot/NBA), tsdb = id TheSportsDB (repli filtré)
const LEAGUES = {
  ligue1: { name: 'Ligue 1', espn: 'soccer/fra.1', tsdb: '4334' },
  ligue2: { name: 'Ligue 2', espn: 'soccer/fra.2', tsdb: '4401' },
  national: { name: 'National', espn: 'soccer/fra.3' },
  coupe: { name: 'Coupe de France', espn: 'soccer/fra.coupe_de_france' },
  champions: { name: 'Ligue des Champions', espn: 'soccer/uefa.champions', tsdb: '4480' },
  europa: { name: 'Ligue Europa', espn: 'soccer/uefa.europa', tsdb: '4481' },
  conference: { name: 'Ligue Conférence', espn: 'soccer/uefa.europa.conf' },
  premierleague: { name: 'Premier League', espn: 'soccer/eng.1', tsdb: '4328' },
  laliga: { name: 'LaLiga', espn: 'soccer/esp.1', tsdb: '4335' },
  seriea: { name: 'Serie A', espn: 'soccer/ita.1', tsdb: '4332' },
  bundesliga: { name: 'Bundesliga', espn: 'soccer/ger.1', tsdb: '4331' },
  primeiraliga: { name: 'Primeira Liga', espn: 'soccer/por.1' },
  eredivisie: { name: 'Eredivisie', espn: 'soccer/ned.1' },
  proleague: { name: 'Pro League', espn: 'soccer/bel.1' },
  brasileirao: { name: 'Brasileirão', espn: 'soccer/bra.1' },
  argentina: { name: 'Liga Profesional', espn: 'soccer/arg.1' },
  mls: { name: 'Major League Soccer', espn: 'soccer/usa.1' },
  nba: { name: 'NBA', espn: 'basketball/nba', tsdb: '4387' },
  top14: { name: 'Top 14', tsdb: '4430' },
  prod2: { name: 'Pro D2', tsdb: '4724' },
  championscup: { name: 'Champions Cup', tsdb: '4446' },
  sixnations: { name: 'Tournoi des Six Nations', tsdb: '4714' },
  betclicelite: { name: 'Betclic Élite', tsdb: '4423' },
  euroleague: { name: 'EuroLeague', tsdb: '4546' },
  liguefeminine: { name: 'Ligue Féminine', tsdb: '4547' },
  f1: { name: 'Formule 1', tsdb: '4370' },
  motogp: { name: 'MotoGP', tsdb: '4407' },
};
const norm = (s = '') => NORMANDIE.test(s);
async function fetchJSON(url, ms = 8000) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Technorizon.fr sport' }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}
function fmtTime(ts) {
  return new Date(ts).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
}
function out(e) {
  return { home: e.home, away: e.away, score: e.score, competition: e.competition, time: fmtTime(e.ts), date: new Date(e.ts).toISOString(), live: !!e.live, normandie: norm(e.home + ' ' + e.away) };
}
// Normandie premier, puis chronologie (résultats: récents d'abord, à venir: proches d'abord)
function sortEvents(list, view) {
  return list.sort((a, b) => (norm(b.home + b.away) - norm(a.home + a.away)) || (view === 'results' ? b.ts - a.ts : a.ts - b.ts));
}
function fresh(list, view) {
  const now = Date.now();
  return list.filter((e) => Number.isFinite(e.ts) && e.home && e.away && (view === 'results'
    ? e.ts <= now + 3 * 3600000 && now - e.ts <= 21 * DAY && e.score !== null && e.score !== undefined
    : e.ts >= now - 3 * 3600000 && e.ts <= now + 45 * DAY));
}
const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
async function espnEvents(league, view) {
  const days = view === 'results' ? [...Array(15).keys()].map((i) => -i) : [...Array(22).keys()].map((i) => i);
  const urls = days.map((i) => 'https://site.api.espn.com/apis/site/v2/sports/' + league.espn + '/scoreboard?dates=' + ymd(new Date(Date.now() + i * DAY)) + '&limit=100');
  const settled = await Promise.allSettled(urls.map((u) => fetchJSON(u)));
  const seen = new Set(); const events = [];
  for (const s of settled) {
    if (s.status !== 'fulfilled') continue;
    for (const ev of s.value.events || []) {
      if (seen.has(ev.id)) continue; seen.add(ev.id);
      const comp = (ev.competitions || [])[0] || {};
      const cs = comp.competitors || [];
      const home = cs.find((c) => c.homeAway === 'home') || cs[0];
      const away = cs.find((c) => c.homeAway === 'away') || cs[1];
      if (!home || !away) continue;
      const state = ev.status && ev.status.type && ev.status.type.state;
      const played = state === 'post' || state === 'in';
      events.push({
        home: home.team.displayName, away: away.team.displayName,
        score: played ? home.score + ' - ' + away.score : null,
        competition: league.name, ts: Date.parse(ev.date), live: state === 'in',
      });
    }
  }
  return sortEvents(fresh(events, view), view);
}
function tsdbEvent(e, competition) {
  const hs = e.intHomeScore, as = e.intAwayScore;
  const played = hs !== null && hs !== undefined && as !== null && as !== undefined;
  const ts = Date.parse((e.dateEvent || '') + 'T' + (e.strTime || '12:00:00') + 'Z');
  return { home: e.strHomeTeam || '', away: e.strAwayTeam || '', score: played ? hs + ' - ' + as : null, competition: e.strLeague || competition, ts, live: /live|in progress/i.test(e.strStatus || '') };
}
async function tsdbEvents(league, view) {
  const kind = view === 'results' ? 'eventspastleague' : 'eventsnextleague';
  const data = await fetchJSON('https://www.thesportsdb.com/api/v1/json/123/' + kind + '.php?id=' + league.tsdb);
  const list = (data.events || []).map((e) => tsdbEvent(e, league.name));
  return sortEvents(fresh(list, view), view);
}
async function getEvents(league, view) {
  if (league.espn) { try { const e = await espnEvents(league, view); if (e.length) return { events: e, source: 'ESPN' }; } catch (_) {} }
  if (league.tsdb) { try { const e = await tsdbEvents(league, view); if (e.length) return { events: e, source: 'TheSportsDB' }; } catch (_) {} }
  return { events: [], source: '' };
}
// Classement accepté seulement s'il est cohérent avec la date (saison août-juin).
function standingsPlausible(rows) {
  if (!rows || rows.length < 4) return false;
  const maxPlayed = Math.max(...rows.map((r) => r.played || 0));
  if (!maxPlayed) return false;
  const now = new Date();
  const seasonStart = new Date(now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1, 7, 1);
  const months = (now - seasonStart) / (30.44 * DAY);
  if (months > 1 && months < 11 && maxPlayed < months * 3.2 - 8) return false; // trop en retard: masqué
  return rows.every((r, i) => i === 0 || (rows[i - 1].pts ?? 0) >= (r.pts ?? 0));
}
async function espnStandings(league) {
  const data = await fetchJSON('https://site.api.espn.com/apis/v2/sports/' + league.espn + '/standings');
  const entries = (((data.children || [])[0] || {}).standings || {}).entries || [];
  const stat = (e, n) => { const s = (e.stats || []).find((x) => x.name === n); return s ? Number(s.value) : 0; };
  return entries.map((e, i) => ({
    rank: stat(e, 'rank') || i + 1, team: e.team.displayName, played: stat(e, 'gamesPlayed'),
    won: stat(e, 'wins'), draw: stat(e, 'ties'), lost: stat(e, 'losses'),
    gf: stat(e, 'pointsFor'), ga: stat(e, 'pointsAgainst'), gd: stat(e, 'pointDifferential'), pts: stat(e, 'points'),
  })).sort((a, b) => a.rank - b.rank);
}
async function tsdbStandings(league) {
  const data = await fetchJSON('https://www.thesportsdb.com/api/v1/json/123/lookuptable.php?l=' + league.tsdb);
  return (data.table || []).map((t) => ({
    rank: Number(t.intRank), team: t.strTeam, played: Number(t.intPlayed), won: Number(t.intWin),
    draw: Number(t.intDraw), lost: Number(t.intLoss), gf: Number(t.intGoalsFor), ga: Number(t.intGoalsAgainst),
    gd: Number(t.intGoalDifference), pts: Number(t.intPoints),
  })).sort((a, b) => a.rank - b.rank);
}
async function getStandings(league) {
  if (league.espn) { try { const r = await espnStandings(league); if (standingsPlausible(r)) return { rows: r, source: 'ESPN' }; } catch (_) {} }
  if (league.tsdb) { try { const r = await tsdbStandings(league); if (standingsPlausible(r)) return { rows: r, source: 'TheSportsDB' }; } catch (_) {} }
  return { rows: [], source: '' };
}
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=120');
  const q = req.query || {};
  const updatedAt = new Date().toISOString();
  try {
    // Vue pays (encadrés): récents + à venir, anciennes exclues, Normandie premier.
    if (!q.view && !q.league && !q.motorsport) {
      const country = countryNames[q.country] || 'France';
      const ids = country === 'France' ? ['ligue1', 'ligue2', 'national'] : ['ligue1'];
      const parts = await Promise.all(ids.map(async (id) => {
        const [r, u] = await Promise.all([getEvents(LEAGUES[id], 'results'), getEvents(LEAGUES[id], 'upcoming')]);
        return [...r.events.slice(0, 9), ...u.events.slice(0, 9)];
      }));
      const events = sortEvents(parts.flat(), 'results').slice(0, 27).map(out);
      return res.status(200).json({ country, events, updatedAt });
    }
    const key = String(q.motorsport || q.league || 'ligue1').toLowerCase().replace(/[^a-z0-9]/g, '');
    const league = LEAGUES[key] || (key.startsWith('provider') ? { name: 'Compétition', tsdb: key.replace('provider', '') } : null);
    if (!league) return res.status(200).json({ league: key, view: q.view || 'results', events: [], message: 'Aucune donnée récente vérifiée pour cette compétition.', updatedAt });
    // Ancien format tableau simple.
    if (!q.view && !q.sport && !q.motorsport) {
      const { rows, source } = await getStandings(league);
      return res.status(200).json({ league: league.name, table: rows.map((r) => ({ team: r.team, played: r.played, points: r.pts })), source, updatedAt });
    }
    const view = ['results', 'upcoming', 'standings'].includes(q.view) ? q.view : 'results';
    if (view === 'standings') {
      const { rows, source } = await getStandings(league);
      return res.status(200).json({ league: league.name, view, events: rows, source, updatedAt,
        message: rows.length ? '' : 'Classement masqué : aucune source à jour vérifiée pour le moment.' });
    }
    const { events, source } = await getEvents(league, view);
    return res.status(200).json({ league: league.name, view, events: events.slice(0, 40).map(out), source, updatedAt,
      message: events.length ? '' : (view === 'results' ? 'Aucun résultat récent vérifié (21 derniers jours).' : 'Aucune rencontre à venir vérifiée (45 prochains jours).') });
  } catch (e) {
    return res.status(200).json({ events: [], message: 'Données sport momentanément indisponibles.', updatedAt });
  }
}
