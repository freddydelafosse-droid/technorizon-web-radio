const test=require("node:test");
const assert=require("node:assert/strict");
const {TOPICS,selectSlot,collectCorpus,ingestCorpus}=require("../lib/jaya-world-ingest.cjs");
const ok=data=>({ok:true,json:async()=>data});
test("deterministic topic, finite pages, no user input URL",()=>{
 assert.equal(selectSlot(0).offset,0);
 assert.equal(selectSlot(TOPICS.length).offset,40);
 assert.equal(selectSlot(TOPICS.length*50).offset,0);
});
test("bulk collection uses genuine returned QIDs, excludes disambiguations, deduplicates and collects multilingual CC0 fields",async()=>{
 const fetcher=async(url,o)=>{
  assert.equal(o.headers.Authorization,undefined);
  if(url.includes("wikipedia.org"))return ok({query:{pages:[
   {ns:0,pageprops:{wikibase_item:"Q1"}},{ns:0,pageprops:{wikibase_item:"Q1"}},{ns:0,pageprops:{wikibase_item:"Q2",disambiguation:""}},
   {ns:0,pageprops:{wikibase_item:"Q3"}},{ns:2,pageprops:{wikibase_item:"Q999"}}
  ]}});
  assert.equal(new URL(url).searchParams.get("ids"),"Q1|Q3");
  return ok({entities:{Q1:{type:"item",labels:{fr:{value:"Exemple"},ja:{value:"例"}},descriptions:{fr:{value:"Description"},ja:{value:"説明"}}},Q3:{type:"item",labels:{fr:{value:"no description"}}}}});
 };
 const r=await collectCorpus(0,fetcher);
 assert.equal(r.entities,1);assert.equal(r.rows.length,2);
});
test("RPC receives no source key outside database and reports actual insert count",async()=>{
 let calls=0;
 const r=await ingestCorpus({slot:2,supabaseUrl:"https://test.supabase.co",serviceKey:"TEST",fetcher:async(url,o)=>{
  calls++;
  if(url.includes("wikipedia.org"))return ok({query:{pages:[{ns:0,pageprops:{wikibase_item:"Q1"}}]}});
  if(url.includes("wikidata.org"))return ok({entities:{Q1:{type:"item",labels:{fr:{value:"Label"}},descriptions:{fr:{value:"Desc"}}}}});
  assert.equal(o.headers.Authorization,"Bearer TEST");
  assert.equal(JSON.parse(o.body).entries.length,1);return ok({inserted:1,state:"ok",total:99});
 }});
 assert.equal(calls,3);assert.equal(r.inserted,1);assert.equal(r.total,99);
});
