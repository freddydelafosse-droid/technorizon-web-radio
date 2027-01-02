/** Low-rate import of CC0 Wikidata metadata. No articles, raw listener data or model calls. */
const TOPICS = [
 "astronomie", "mathématiques", "physique", "chimie", "biologie", "géologie", "botanique", "zoologie", "écologie", "océanographie",
 "histoire mondiale", "archéologie", "civilisations anciennes", "géographie", "pays du monde", "patrimoine culturel", "architecture",
 "musique électronique", "histoire de la musique", "instruments de musique", "arts plastiques", "littérature", "cinéma", "théâtre",
 "sports olympiques", "football", "cyclisme", "athlétisme", "informatique", "inventions", "ingénierie", "énergie", "transports",
 "langues du monde", "linguistique", "philosophie", "économie", "institutions internationales", "agriculture", "cuisine",
 "climatologie", "météorologie", "biodiversité", "exploration spatiale", "optique", "robotique", "géométrie", "découvertes scientifiques"
];
const LANGS = ["fr","en","es","de","it","nl","pt","pl","ja"];
const HEADERS = {Accept:"application/json","User-Agent":"Technorizon-Jaya-Brain/4.1 (https://technorizon.fr)"};
const clean = (x, max) => String(x ?? "").replace(/[\x00-\x1f\x7f]/g," ").replace(/\s+/g," ").trim().slice(0,max);
const goodId = id => /^Q[1-9]\d{0,14}$/.test(String(id));
async function getJSON(base, params, fetcher) {
 const response = await fetcher(base+"?"+new URLSearchParams(params),{headers:HEADERS,signal:AbortSignal.timeout(10000)});
 if (!response.ok) throw Error("Wikimedia HTTP "+response.status);
 const data=await response.json();
 if (data.error) throw Error("Wikimedia API error");
 return data;
}
// Fixed topics and deterministic round-robin pagination, no arbitrary URL or term input.
function selectSlot(slot) {
 const n = Math.max(0, Math.floor(Number(slot)||0));
 return {topic:TOPICS[n%TOPICS.length], offset:Math.floor(n/TOPICS.length)%50*40};
}
async function collectCorpus(slot, fetcher=globalThis.fetch) {
 const {topic,offset}=selectSlot(slot);
 const pages=await getJSON("https://fr.wikipedia.org/w/api.php",{
   action:"query",generator:"search",gsrsearch:topic,gsrnamespace:"0",gsrlimit:"40",gsroffset:String(offset),
   prop:"pageprops",ppprop:"wikibase_item|disambiguation",format:"json",formatversion:"2",maxlag:"5"
 },fetcher);
 const ids=[...new Set((Array.isArray(pages?.query?.pages)?pages.query.pages:[])
   .filter(p=>p.ns===0&&!p.missing&&!Object.hasOwn(p.pageprops||{},"disambiguation"))
   .map(p=>p.pageprops?.wikibase_item).filter(goodId))].slice(0,40);
 if(!ids.length)return {topic,offset,entities:0,rows:[]};
 const data=await getJSON("https://www.wikidata.org/w/api.php",{
  action:"wbgetentities",ids:ids.join("|"),props:"labels|descriptions",languages:LANGS.join("|"),
  format:"json",formatversion:"2",maxlag:"5"
 },fetcher);
 const rows=[];
 const snapshot_date=new Date().toISOString().slice(0,10);
 for(const id of ids) {
  const item=data?.entities?.[id];
  if(!item||item.missing||item.type!=="item")continue;
  for(const language of LANGS) {
   const label=clean(item.labels?.[language]?.value,150);
   const description=clean(item.descriptions?.[language]?.value,300);
   if(label&&description)rows.push({qid:id,language,label,description,snapshot_date});
  }
 }
 return {topic,offset,entities:new Set(rows.map(r=>r.qid)).size,rows};
}
async function ingestCorpus({slot,supabaseUrl,serviceKey,fetcher=globalThis.fetch}) {
 if (!supabaseUrl||!serviceKey) throw Error("Configuration serveur manquante");
 const data=await collectCorpus(slot,fetcher);
 if(!data.rows.length)return {topic:data.topic,offset:data.offset,entities:0,attempted:0,inserted:0};
 const response=await fetcher(supabaseUrl.replace(/\/$/,"")+"/rest/v1/rpc/jaya_corpus_ingest_v1",{
  method:"POST",headers:{apikey:serviceKey,Authorization:"Bearer "+serviceKey,"Content-Type":"application/json"},
  signal:AbortSignal.timeout(10000),body:JSON.stringify({entries:data.rows})
 });
 if(!response.ok)throw Error("Corpus RPC HTTP "+response.status);
 const result=await response.json();
 if(!result||typeof result!=="object"||typeof result.inserted!=="number")throw Error("Corpus RPC invalid response");
 return {topic:data.topic,offset:data.offset,entities:data.entities,attempted:data.rows.length,...result};
}
module.exports={TOPICS,LANGS,selectSlot,collectCorpus,ingestCorpus};
