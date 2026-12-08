const {daily}=require('../lib/technoroscope-daily.cjs');
const fs=require('node:fs');const path=require('node:path');
module.exports=async(req,res)=>{
 if(req.method!=='GET')return res.status(405).end();
 try{
 const sharp=require('sharp');const d=daily();
 if(req.query.date&&req.query.date!==d.date)return res.status(409).json({error:'Date indisponible'});
 const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const wrap=s=>{let lines=[],line='';for(const w of s.split(' ')){if((line+' '+w).trim().length>36){lines.push(line);line=w}else line=(line+' '+w).trim()}if(line)lines.push(line);if(lines.length>9)throw Error('Texte trop long');return lines};
 const cells=d.rows.map((r,i)=>{const x=30+(i%3)*400,y=330+Math.floor(i/3)*280,c=i%2?'#ff64d4':'#10edff';return '<rect x="'+x+'" y="'+y+'" width="390" height="268" rx="17" fill="#040c22" stroke="'+c+'" stroke-width="2"/><text x="'+(x+16)+'" y="'+(y+40)+'" font-size="26" font-weight="bold" fill="'+c+'">'+esc(r.name.toUpperCase())+'</text>'+wrap(r.text).map((l,j)=>'<text x="'+(x+16)+'" y="'+(y+75+j*20)+'" font-size="17" fill="white">'+esc(l)+'</text>').join('')}).join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1250" height="1650"><defs><linearGradient id="bg"><stop stop-color="#053e7d"/><stop offset="1" stop-color="#350d42"/></linearGradient></defs><rect width="1250" height="1650" fill="url(#bg)"/><g font-family="DejaVu Sans,sans-serif"><text x="35" y="95" fill="#e9faff" font-size="68" font-weight="bold">TECHNORIZON.FR</text><text x="38" y="130" fill="white" font-size="22">LA MUSIQUE SANS FRONTIÈRES</text><text x="35" y="210" fill="#00eaff" font-size="62" font-weight="bold">TECHNOROSCOPE</text><text x="38" y="265" fill="white" font-size="30">'+esc(new Intl.DateTimeFormat('fr-FR',{dateStyle:'full',timeZone:'Europe/Paris'}).format(new Date(d.date+'T12:00:00Z')).toUpperCase())+'</text>'+cells+'<text x="625" y="1530" text-anchor="middle" fill="#00eaff" font-size="33" font-weight="bold">VOTRE HOROSCOPE COMPLET SUR TECHNORIZON.FR</text></g></svg>';
 const photo=await sharp(fs.readFileSync(path.join(process.cwd(),'Jaya-officielle.jpg'))).resize(300,265,{fit:'cover',position:'attention'}).png().toBuffer();
 const png=await sharp(Buffer.from(svg)).composite([{input:photo,left:920,top:25}]).png().toBuffer();
 res.setHeader('Content-Type','image/png');res.setHeader('Cache-Control','no-store');res.setHeader('X-Technoroscope-Date',d.date);return res.status(200).send(png);
 }catch(e){return res.status(500).json({error:'Rendu indisponible'});}
};