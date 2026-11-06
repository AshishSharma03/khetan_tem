// Khetan Ajeya API: owns the database, admin login, leads, posts and media. The Vercel frontend forwards /api calls here.
import http from 'node:http';
import path from 'node:path';
import {mkdirSync,readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import sharp from 'sharp';

const PORT=Number(process.env.PORT||3201);
const DATA_DIR=process.env.CMS_DATA_DIR||path.join(import.meta.dirname,'..','.data');
const ALLOWED_ORIGINS=(process.env.ALLOWED_ORIGINS||'http://localhost:3000').split(',').map(o=>o.trim()).filter(Boolean);
const SECURE_COOKIE=process.env.NODE_ENV==='production';
const SESSION_HOURS=8,JSON_LIMIT=100_000,UPLOAD_LIMIT=8_500_000;

mkdirSync(DATA_DIR,{recursive:true});
const db=new DatabaseSync(path.join(DATA_DIR,'ajeya.sqlite'));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS entries(id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY, data BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY, count INTEGER, expires INTEGER);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, expires INTEGER NOT NULL, user_id TEXT);
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'admin', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS leads(id TEXT PRIMARY KEY, created_at TEXT NOT NULL, company TEXT NOT NULL, mobile TEXT NOT NULL, alt_mobile TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', contact_person TEXT NOT NULL DEFAULT '', sub_type TEXT NOT NULL DEFAULT '', gst TEXT NOT NULL DEFAULT '', pan TEXT NOT NULL DEFAULT '', pincode TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS leads_created_at ON leads(created_at);`);

if(!db.prepare('SELECT id FROM users LIMIT 1').get()&&process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD_HASH)db.prepare('INSERT INTO users(id,email,password_hash,created_at) VALUES (?,?,?,?)').run(randomBytes(12).toString('hex'),process.env.ADMIN_EMAIL,process.env.ADMIN_PASSWORD_HASH,new Date().toISOString());
if(!db.prepare('SELECT key FROM settings WHERE key=?').get('seeded')){
 const seed=JSON.parse(readFileSync(new URL('./seed-posts.json',import.meta.url),'utf8'));
 for(const p of seed)db.prepare('INSERT OR IGNORE INTO entries VALUES (?,?)').run(p.slug,JSON.stringify({...p,id:p.slug,kind:'blog'}));
 db.prepare('INSERT INTO settings VALUES (?,?)').run('seeded','1');
}

const digest=v=>createHash('sha256').update(v).digest('hex');
const allEntries=()=>db.prepare('SELECT data FROM entries').all().map(r=>JSON.parse(r.data)).sort((a,b)=>b.date.localeCompare(a.date));
const allLeads=()=>db.prepare('SELECT id,created_at AS createdAt,company,mobile,alt_mobile AS altMobile,email,contact_person AS contactPerson,sub_type AS subType,gst,pan,pincode,city,address FROM leads ORDER BY created_at DESC').all();

function sessionToken(req){return (req.headers.cookie||'').split(';').map(c=>c.trim()).find(c=>c.startsWith('ajeya_admin='))?.slice(12)||'';}
function authenticated(req){
 const token=sessionToken(req);if(!token)return false;
 const row=db.prepare('SELECT s.expires FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=?').get(digest(token));
 return !!row&&row.expires>Date.now();
}
const cookie=(value,maxAge)=>`ajeya_admin=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${SECURE_COOKIE?'; Secure':''}`;

function login(email,password){
 const now=Date.now(),attempt=db.prepare('SELECT count,expires FROM attempts WHERE id=?').get('login');
 if(attempt&&attempt.expires>now&&attempt.count>=8)return {error:'Too many attempts. Try again in 15 minutes.',status:429};
 if(!db.prepare('SELECT id FROM users LIMIT 1').get())return {error:'Admin login is not configured.',status:401};
 const user=db.prepare('SELECT id,password_hash FROM users WHERE email=?').get(email);
 const [salt,hash]=(user?.password_hash||'00:00').split(':');
 const actual=scryptSync(password,salt,64),expected=Buffer.from(hash,'hex');
 if(!user||actual.length!==expected.length||!timingSafeEqual(actual,expected)){
  const recent=attempt&&attempt.expires>now;
  db.prepare('INSERT OR REPLACE INTO attempts VALUES (?,?,?)').run('login',recent?attempt.count+1:1,recent?attempt.expires:now+900000);
  return {error:'Email or password is incorrect.',status:401};
 }
 db.prepare('DELETE FROM attempts WHERE id=?').run('login');db.prepare('DELETE FROM sessions WHERE expires<?').run(now);
 const token=randomBytes(32).toString('hex');
 db.prepare('INSERT INTO sessions(token,expires,user_id) VALUES (?,?,?)').run(digest(token),now+SESSION_HOURS*3600000,user.id);
 return {token};
}

function validateLead(v){
 const text=(key,max)=>typeof v[key]==='string'?v[key].replace(/\s+/g,' ').trim().slice(0,max):'';
 const c={company:text('company',160),mobile:text('mobile',10),altMobile:text('altMobile',10),email:text('email',200),contactPerson:text('contactPerson',100),subType:text('subType',60),gst:text('gst',15).toUpperCase(),pan:text('pan',10).toUpperCase(),pincode:text('pincode',6),city:text('city',100),address:text('address',400)};
 if(!c.company)return 'Please enter the company name.';
 if(!/^[6-9]\d{9}$/.test(c.mobile))return 'Please enter a valid 10-digit mobile number.';
 if(c.altMobile&&!/^[6-9]\d{9}$/.test(c.altMobile))return 'Please enter a valid 10-digit alternate mobile number.';
 if(c.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))return 'Please enter a valid email address.';
 if(c.gst&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(c.gst))return 'Please enter a valid 15-character GST number.';
 if(c.pan&&!/^[A-Z]{5}\d{4}[A-Z]$/.test(c.pan))return 'Please enter a valid 10-character PAN number.';
 if(c.pincode&&!/^\d{6}$/.test(c.pincode))return 'Please enter a valid 6-digit pincode.';
 return c;
}
function validateEntry(v){
 const text=(key,max)=>typeof v[key]==='string'?v[key].trim().slice(0,max):'';
 const e={id:text('id',100)||randomBytes(12).toString('hex'),kind:v.kind,slug:text('slug',100),title:text('title',160),excerpt:text('excerpt',400),category:text('category',60),image:text('image',200),date:text('date',10),published:v.published===true,body:text('body',40000)};
 if(!['blog','gallery'].includes(String(e.kind))||!e.title||!e.excerpt||!e.category||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.slug)||!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!Number.isFinite(Date.parse(e.date))||!/^\/(?:images\/[a-zA-Z0-9._-]+|api\/media\/[a-f0-9]+)$/.test(e.image)||e.kind==='blog'&&!e.body)return null;
 return e;
}

// Requests reach this server through Vercel, so per-address limits see shared addresses; keep this generous.
const recent=new Map();
function limited(ip){const now=Date.now(),hits=(recent.get(ip)||[]).filter(t=>now-t<10*60_000);hits.push(now);recent.set(ip,hits);return hits.length>120;}

function send(res,status,body,headers={}){res.writeHead(status,{'Content-Type':'application/json','X-Content-Type-Options':'nosniff',...headers});res.end(JSON.stringify(body));}
const allowedOrigin=req=>ALLOWED_ORIGINS.includes(req.headers.origin||'');
function readBody(req,limit){
 return new Promise((resolve,reject)=>{
  const chunks=[];let size=0;
  req.on('data',c=>{size+=c.length;if(size>limit){reject(Object.assign(Error('too large'),{tooLarge:true}));req.destroy();}else chunks.push(c);});
  req.on('end',()=>resolve(Buffer.concat(chunks)));req.on('error',reject);
 });
}
async function readJson(req){return JSON.parse((await readBody(req,JSON_LIMIT)).toString('utf8'));}

const qrEnabled=()=>{const r=db.prepare('SELECT value FROM settings WHERE key=?').get('qr_enabled');return !r||r.value!=='0';};
async function handleLead(req,res){
 if(req.headers.origin&&!allowedOrigin(req))return send(res,403,{error:'Invalid origin'});
 if(!qrEnabled())return send(res,403,{error:'Customer registration is currently closed.'});
 const data=await readJson(req);
 if(data.website)return send(res,200,{ok:true}); // honeypot: bots fill the hidden field
 const lead=validateLead(data);
 if(typeof lead==='string')return send(res,400,{error:lead});
 if(limited(req.headers['x-forwarded-for']?.split(',')[0]||'local'))return send(res,429,{error:'Too many submissions. Please try again later.'});
 db.prepare('INSERT INTO leads(id,created_at,company,mobile,alt_mobile,email,contact_person,sub_type,gst,pan,pincode,city,address) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)').run(randomBytes(12).toString('hex'),new Date().toISOString(),lead.company,lead.mobile,lead.altMobile,lead.email,lead.contactPerson,lead.subType,lead.gst,lead.pan,lead.pincode,lead.city,lead.address);
 send(res,200,{ok:true});
}
async function handleAdmin(req,res){
 if(!allowedOrigin(req))return send(res,403,{error:'Invalid origin'});
 const data=await readJson(req);
 if(data.action==='login'){
  if(typeof data.email!=='string'||typeof data.password!=='string'||data.password.length>256)return send(res,400,{error:'Invalid credentials'});
  const result=login(data.email,data.password);
  return result.error?send(res,result.status,{error:result.error}):send(res,200,{ok:true},{'Set-Cookie':cookie(result.token,SESSION_HOURS*3600)});
 }
 if(!authenticated(req))return send(res,401,{error:'Please log in'});
 if(data.action==='logout'){db.prepare('DELETE FROM sessions WHERE token=?').run(digest(sessionToken(req)));return send(res,200,{ok:true},{'Set-Cookie':cookie('',0)});}
 if(data.action==='setQr'){db.prepare('INSERT OR REPLACE INTO settings VALUES (?,?)').run('qr_enabled',data.enabled===false?'0':'1');return send(res,200,{ok:true,qrEnabled:data.enabled!==false});}
 if(data.action==='delete'){if(typeof data.id!=='string')return send(res,400,{error:'Invalid post'});db.prepare('DELETE FROM entries WHERE id=?').run(data.id);return send(res,200,{ok:true});}
 if(data.action==='deleteCustomer'){if(typeof data.id!=='string')return send(res,400,{error:'Invalid customer'});db.prepare('DELETE FROM leads WHERE id=?').run(data.id);return send(res,200,{ok:true});}
 if(data.action==='save'){
  const entry=validateEntry(data.entry||{});
  if(!entry)return send(res,400,{error:'Complete all fields. Use a valid slug, date and uploaded image.'});
  if(allEntries().some(e=>e.id!==entry.id&&e.slug===entry.slug&&e.kind===entry.kind))return send(res,409,{error:'This URL slug already exists.'});
  db.prepare('INSERT OR REPLACE INTO entries VALUES (?,?)').run(entry.id,JSON.stringify(entry));
  return send(res,200,{ok:true,id:entry.id});
 }
 send(res,400,{error:'Unknown action'});
}
async function handleUpload(req,res){
 if(!allowedOrigin(req)||!authenticated(req))return send(res,403,{error:'Please log in'});
 const body=await readBody(req,UPLOAD_LIMIT);
 try{
  const form=await new Response(body,{headers:{'Content-Type':req.headers['content-type']||''}}).formData(),file=form.get('image');
  if(!(file instanceof File)||file.size>8000000||!['image/jpeg','image/png','image/webp'].includes(file.type))return send(res,400,{error:'Upload a JPG, PNG or WebP under 8 MB'});
  const output=await sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25000000}).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer();
  const id=randomBytes(16).toString('hex');db.prepare('INSERT INTO media VALUES (?,?)').run(id,output);
  send(res,200,{url:`/api/media/${id}`});
 }catch{send(res,400,{error:'Image could not be processed'});}
}
function handleMedia(res,id){
 const row=/^[a-f0-9]{32}$/.test(id)?db.prepare('SELECT data FROM media WHERE id=?').get(id):undefined;
 if(!row){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'public,max-age=31536000,immutable','X-Content-Type-Options':'nosniff'});res.end(Buffer.from(row.data));
}

http.createServer(async(req,res)=>{
 const {pathname}=new URL(req.url,'http://localhost');
 try{
  if(req.method==='GET'){
   if(pathname==='/health')return send(res,200,{ok:true});
   if(pathname==='/api/public/entries')return send(res,200,allEntries().filter(e=>e.published));
   if(pathname==='/api/public/config')return send(res,200,{qrEnabled:qrEnabled()},{'Cache-Control':'no-store'});
   if(pathname==='/api/admin/data')return authenticated(req)?send(res,200,{entries:allEntries(),customers:allLeads(),qrEnabled:qrEnabled()},{'Cache-Control':'no-store'}):send(res,401,{error:'Please log in'});
   if(pathname.startsWith('/api/media/'))return handleMedia(res,pathname.slice(11));
  }
  if(req.method==='POST'){
   if(pathname==='/api/customer-registration')return await handleLead(req,res);
   if(pathname==='/api/admin')return await handleAdmin(req,res);
   if(pathname==='/api/admin/upload')return await handleUpload(req,res);
  }
  send(res,404,{error:'Not found'});
 }catch(e){
  if(res.headersSent)return res.end();
  if(e.tooLarge)return send(res,413,{error:'Request too large'});
  if(e instanceof SyntaxError)return send(res,400,{error:'Invalid request'});
  console.error(e);send(res,500,{error:'Server error'});
 }
}).listen(PORT,'0.0.0.0',()=>console.log(`Khetan API listening on ${PORT}`));
