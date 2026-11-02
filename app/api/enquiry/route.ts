import nodemailer from 'nodemailer';
export const runtime='nodejs';

const SYSTEMS=['Help me choose','Sliding windows & doors','Casement windows & doors','Multiple systems','Business partnership'];
const recent=new Map<string,number[]>();
function limited(ip:string){const now=Date.now(),hits=(recent.get(ip)||[]).filter(t=>now-t<10*60_000);hits.push(now);recent.set(ip,hits);return hits.length>5;}
const clean=(v:unknown,max:number)=>typeof v==='string'?v.replace(/[\r\n]+/g,' ').trim().slice(0,max):'';

export async function POST(req:Request){
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return Response.json({error:'Invalid origin'},{status:403});
 if(Number(req.headers.get('content-length'))>20000)return Response.json({error:'Request too large'},{status:413});
 let data:Record<string,unknown>;try{data=await req.json();}catch{return Response.json({error:'Invalid request'},{status:400});}
 if(data.website)return Response.json({ok:true}); // honeypot: bots fill the hidden field
 const name=clean(data.name,100),mobile=clean(data.mobile,10),email=clean(data.email,200),city=clean(data.city,100),system=SYSTEMS.includes(String(data.system))?String(data.system):SYSTEMS[0];
 const message=typeof data.message==='string'?data.message.trim().slice(0,4000):'';
 if(!name||!city||!message||!/^[6-9]\d{9}$/.test(mobile)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return Response.json({error:'Please complete all fields with a valid mobile number and email.'},{status:400});
 if(limited(req.headers.get('x-forwarded-for')?.split(',')[0]||'local'))return Response.json({error:'Too many enquiries. Please try again later.'},{status:429});
 const {SMTP_HOST,SMTP_PORT,SMTP_USER,SMTP_PASS,ENQUIRY_TO}=process.env;
 if(!SMTP_HOST||!SMTP_USER||!SMTP_PASS)return Response.json({error:'Email is not configured.'},{status:500});
 const port=Number(SMTP_PORT||465);
 const transport=nodemailer.createTransport({host:SMTP_HOST,port,secure:port===465,auth:{user:SMTP_USER,pass:SMTP_PASS}});
 try{
  await transport.sendMail({from:`"Khetan Ajeya Website" <${SMTP_USER}>`,to:ENQUIRY_TO||SMTP_USER,replyTo:{name,address:email},subject:`Ajeya project enquiry — ${name}`,text:`Name: ${name}\nMobile: ${mobile}\nEmail: ${email}\nCity: ${city}\nInterested in: ${system}\n\n${message}`});
 }catch(e){console.error('Enquiry email failed',e);return Response.json({error:'We could not send your enquiry. Please email sales@khetanajeya.com.'},{status:502});}
 return Response.json({ok:true});
}
