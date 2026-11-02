import nodemailer from 'nodemailer';
import {saveCustomer,validateCustomer,type Customer} from '../../../lib/cms';
export const runtime='nodejs';

const recent=new Map<string,number[]>();
function limited(ip:string){const now=Date.now(),hits=(recent.get(ip)||[]).filter(t=>now-t<10*60_000);hits.push(now);recent.set(ip,hits);return hits.length>20;}

// Without persistent storage (Vercel) the admin panel cannot hold submissions, so email them instead of losing them.
async function emailCustomer(c:Customer){
 const {SMTP_HOST,SMTP_PORT,SMTP_USER,SMTP_PASS,ENQUIRY_TO}=process.env;
 if(!SMTP_HOST||!SMTP_USER||!SMTP_PASS)throw Error('Email is not configured.');
 const port=Number(SMTP_PORT||465);
 await nodemailer.createTransport({host:SMTP_HOST,port,secure:port===465,auth:{user:SMTP_USER,pass:SMTP_PASS}}).sendMail({from:`"Khetan Ajeya Website" <${SMTP_USER}>`,to:ENQUIRY_TO||SMTP_USER,subject:`New customer registration — ${c.company}`,text:`Company Name: ${c.company}\nMobile: ${c.mobile}\nAlternate Mobile: ${c.altMobile}\nEmail: ${c.email}\nContact Person: ${c.contactPerson}\nSub Type: ${c.subType}\nGST Number: ${c.gst}\nPAN Number: ${c.pan}\nPincode: ${c.pincode}\nCity: ${c.city}\nAddress: ${c.address}`});
}

export async function POST(req:Request){
 const origin=req.headers.get('origin'),host=req.headers.get('x-forwarded-host')||req.headers.get('host');if(origin&&new URL(origin).host!==host)return Response.json({error:'Invalid origin'},{status:403});
 if(Number(req.headers.get('content-length'))>20000)return Response.json({error:'Request too large'},{status:413});
 let data:Record<string,unknown>;try{data=await req.json();}catch{return Response.json({error:'Invalid request'},{status:400});}
 if(data.website)return Response.json({ok:true}); // honeypot: bots fill the hidden field
 const customer=validateCustomer(data);
 if(typeof customer==='string')return Response.json({error:customer},{status:400});
 if(limited(req.headers.get('x-forwarded-for')?.split(',')[0]||'local'))return Response.json({error:'Too many submissions. Please try again later.'},{status:429});
 try{saveCustomer(customer);}catch(e){
  console.error('Customer save failed',e);
  try{await emailCustomer(customer);}catch(err){console.error('Customer email failed',err);return Response.json({error:'We could not save your details. Please email sales@khetanajeya.com.'},{status:502});}
 }
 return Response.json({ok:true});
}
