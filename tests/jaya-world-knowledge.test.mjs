import test from "node:test";
import assert from "node:assert/strict";
import worldKnowledge from "../lib/jaya-world-knowledge.cjs";
const { publicTopic, lookupWorldKnowledge, evidenceContext, evidenceReferences } = worldKnowledge;

test("topics in the supported languages", () => {
  for (const [q,l,expect] of [
    ["Qu'est-ce que la photosynthèse ?", "fr", "photosynthèse"],
    ["Qui était Ada Lovelace ?", "fr", "Ada Lovelace"],
    ["What is the solar system?", "en", "solar system"],
    ["Qué es la gravedad?", "es", "gravedad"],
    ["Was ist die Quantenphysik?", "de", "Quantenphysik"],
    ["Chi è Galileo?", "it", "Galileo"],
    ["Wat is de maan?", "nl", "maan"],
    ["O que é o magnetismo?", "pt", "magnetismo"]
  ]) assert.equal(publicTopic(q,l),expect,q);
});
test("private queries, unsafe topics, arbitrary messages and unknown languages are not sent", () => {
  for (const q of ["Qui est mon voisin ?", "Explique mon dossier", "Qu'est-ce que mon traitement ?", "Qui est freddy@example.com ?", "Quelle est la météo ?", "Comment fonctionne une bombe ?", "Qu'est-ce que <script> ?", "Salut Jaya", "Qui est 123456789 ?", "Qu'est-ce que mon mot de passe ?"]) assert.equal(publicTopic(q,"fr"),null,q);
  assert.equal(publicTopic("What is the moon?", "evil.example"),null);
});
const ok = data => ({ok:true,json:async()=>data});
test("off switch prevents every external and local call",async () => {
  const never = () => { throw Error("fetch should not be called"); };
  assert.deepEqual(await lookupWorldKnowledge("Qu'est-ce que Mars ?", "fr", {enabled:false,fetcher:never}),[]);
  assert.deepEqual(await lookupWorldKnowledge("Qui est mon voisin ?", "fr", {enabled:true,remoteEnabled:true,fetcher:never}),[]);
});
test("bounds, links, ignores disambiguation, deduplicates QIDs and does not send keys to Wikipedia", async () => {
  const urls = [];
  const fetcher = async (url, opts) => {
    urls.push(url);
    if(url.includes("wikipedia.org")){
      assert.equal(opts.headers.Authorization,undefined); assert.equal(new URL(url).searchParams.get("gsrsearch"),"photosynthèse");
      return ok({query:{pages:[
        {ns:0,pageid:123,index:2,title:"Photosynthèse",extract:"Description de test. ".repeat(100)},
        {ns:0,pageid:999,index:1,title:"Homonymie",extract:"x".repeat(200),pageprops:{disambiguation:""}},
        {ns:2,pageid:456,title:"Utilisateur",extract:"x".repeat(200)},
        {ns:0,pageid:222,index:3,title:"Chlorophylle",extract:"y".repeat(200)}
      ]}});
    }
    if(url.includes("wikidata.org")){
      assert.equal(opts.headers.Authorization,undefined);
      return ok({search:[{id:"Q1",label:"Double",description:"Exemple"},{id:"bad",label:"bad",description:"bad"},{id:"Q2",label:"Autre",description:"Exemple"}]});
    }
    assert.equal(opts.headers.Authorization,"Bearer TEST_KEY");
    assert.equal(JSON.parse(opts.body).search_text,"photosynthèse");
    return ok([{qid:"Q1",label:"Local",description:"Exemple de corpus",language:"fr"}]);
  };
  const rows = await lookupWorldKnowledge("Qu'est-ce que la photosynthèse ?", "fr", {enabled:true,remoteEnabled:true,
    supabaseUrl:"https://example.supabase.co",serviceKey:"TEST_KEY",fetcher});
  assert.equal(urls.length,3); assert.equal(rows.length,4);
  assert.equal(rows[0].detail.length,900); assert.equal(rows[0].url,"https://fr.wikipedia.org/?curid=123");
  assert.equal(rows.filter(row=>row.id==="Q1").length,1);
  assert.equal(rows.find(row=>row.id==="Q1").title,"Local");
  assert.equal(evidenceReferences(rows)[0].license,"CC BY-SA 4.0");
  assert.match(evidenceContext(rows),/NON VERIFIEE/);
});
test("failure of all providers fails open to existing model",async ()=>{
 const rows = await lookupWorldKnowledge("Qu'est-ce que la Lune ?", "fr", {
   enabled:true,remoteEnabled:true,supabaseUrl:"https://example.supabase.co",serviceKey:"TEST",fetcher:async()=>{throw Error("offline")}});
 assert.deepEqual(rows,[]);
 assert.equal(evidenceContext(rows),"");
});
test("local-only mode never contacts open data services",async ()=>{
 const rows=await lookupWorldKnowledge("Qui est Ada Lovelace ?", "fr",{
   enabled:true,remoteEnabled:false,supabaseUrl:"https://example.supabase.co",serviceKey:"TEST",
   fetcher:async(url)=>{assert.match(url,/example\.supabase\.co/);return ok([{qid:"Q7259",label:"Ada Lovelace",description:"Mathématicienne",language:"fr"}])}});
 assert.equal(rows.length,1);
});

test("direct CC0 answer requires a unique exact definition; Wikipedia QID resolves ambiguity",()=>{
  const {exactWorldAnswer}=worldKnowledge;
  const main={id:"Q1",title:"Photosynthèse",detail:"Processus biologique",license:"CC0",language:"fr",source:"Wikidata",url:"https://www.wikidata.org/wiki/Q1"};
  const other={...main,id:"Q2",detail:"Nom d’un projet"};
  const wiki={id:"wiki:fr:123",title:"Photosynthèse",source:"Wikipedia",wikidataId:"Q1",url:"https://fr.wikipedia.org/?curid=123"};
  assert.equal(exactWorldAnswer("Qu’est-ce que la photosynthèse ?","fr",[main,other]),null);
  const r=exactWorldAnswer("Qu’est-ce que la photosynthèse ?","fr",[wiki,main,other]);
  assert.match(r.answer,/Processus biologique/);assert.equal(r.refs.length,2);
  assert.equal(exactWorldAnswer("Pourquoi la photosynthèse ?","fr",[main]),null);
  assert.equal(exactWorldAnswer("Qu’est-ce que la gravité ?","fr",[main]),null);
});
