import {timingSafeEqual} from "node:crypto";
const JAYA_STATION_PRONUNCIATION={word:"Technorizons",alias:"Tèknorizon",silent_final_s:true};
function ttsForJaya(text){
 return String(text||"").replace(/\bTechnorizons?\b/gi,"Technorizons")
  .replace(/\bTechnorizons\.fr\b/gi,"Technorizons point F R");
}
async function jayaTtsPayload(text){
 const vocal=ttsForJaya(text);
 return {
  text:vocal.replace(/\bTechnorizons\b/g,JAYA_STATION_PRONUNCIATION.alias),
  model_id:"eleven_multilingual_v2",
  voice_settings:{speed:0.95,stability:0.34,similarity_boost:0.80,style:0.34,use_speaker_boost:true}
 };
}

const VOICE="bkBb0X46TbX2PU8PC5vY";
export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 if(process.env.VERCEL_ENV!=="preview")return res.status(404).end();
 if(req.method!=="POST")return res.status(405).end();
 const secret=process.env.JAYA_STUDIO_SECRET;
 const supplied=String(req.headers.authorization||"");
 const expected="Bearer "+secret;
 if(!secret||Buffer.byteLength(supplied)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(supplied),Buffer.from(expected)))return res.status(401).json({error:"Accès refusé"});
 const key=process.env.ELEVENLABS_API_KEY;
 if(!key)return res.status(503).json({error:"ElevenLabs non configuré en preview"});
 const text=typeof req.body?.text==="string"?req.body.text.trim():"";
 if(text.length<12||text.length>400)return res.status(400).json({error:"Texte de 12 à 400 caractères requis"});
 try{
 const response=await fetch("https://api.elevenlabs.io/v1/text-to-speech/"+VOICE,{method:"POST",headers:{"xi-api-key":key,"Content-Type":"application/json","Accept":"audio/mpeg"},body:JSON.stringify(await jayaTtsPayload(text)),signal:AbortSignal.timeout(25000)});
 if(!response.ok)return res.status(502).json({error:"Synthèse indisponible",status:response.status});
 if(!(response.headers.get("content-type")||"").includes("audio/"))return res.status(502).json({error:"Réponse non audio"});
 const audio=Buffer.from(await response.arrayBuffer());
 res.setHeader("Content-Type","audio/mpeg");return res.status(200).send(audio);
 }catch{return res.status(502).json({error:"Synthèse indisponible"});}
}