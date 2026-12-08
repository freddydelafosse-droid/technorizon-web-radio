const {daily}=require('../lib/technoroscope-daily.cjs');
module.exports=(req,res)=>{if(req.method!=='GET')return res.status(405).end();res.setHeader('Cache-Control','no-store');return res.status(200).json(daily());};
