import 'server-only';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {createHash,randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {cookies} from 'next/headers';
import seed from '../content/posts.json';
export type Entry={id:string;kind:'blog'|'gallery';slug:string;title:string;excerpt:string;category:string;image:string;date:string;published:boolean;body:string};
export type Customer={id:string;createdAt:string;company:string;mobile:string;altMobile:string;email:string;contactPerson:string;subType:string;gst:string;pan:string;pincode:string;city:string;address:string};
let db:DatabaseSync;
export function database(){
 if(db)return db;
 if(process.env.VERCEL)throw new Error('CMS requires persistent storage. Configure a persistent Node server before enabling the admin.');
 const dir=process.env.CMS_DATA_DIR||path.join(process.cwd(),'.data');mkdirSync(dir,{recursive:true});db=new DatabaseSync(path.join(dir,'ajeya.sqlite'));
 db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS entries(id TEXT PRIMARY KEY, data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, expires INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY,count INTEGER,expires INTEGER); CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY,data BLOB NOT NULL); CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS customers(id TEXT PRIMARY KEY, data TEXT NOT NULL);');
 if(!db.prepare('SELECT key FROM settings WHERE key=?').get('seeded')){for(const p of seed)db.prepare('INSERT OR IGNORE INTO entries VALUES (?,?)').run(p.slug,JSON.stringify({...p,id:p.slug,kind:'blog'}));db.prepare('INSERT INTO settings VALUES (?,?)').run('seeded','1');}
 return db;
}
export function entries(publishedOnly=false):Entry[]{if(process.env.VERCEL&&publishedOnly)return seed.filter(p=>p.published).map(p=>({...p,id:p.slug,kind:'blog' as const}));return (database().prepare('SELECT data FROM entries').all() as {data:string}[]).map(r=>JSON.parse(r.data) as Entry).filter(p=>!publishedOnly||p.published).sort((a,b)=>b.date.localeCompare(a.date));}
const digest=(v:string)=>createHash('sha256').update(v).digest('hex');
export async function authenticated(){const token=(await cookies()).get('ajeya_admin')?.value;if(!token)return false;const row=database().prepare('SELECT expires FROM sessions WHERE token=?').get(digest(token)) as {expires:number}|undefined;return !!row&&row.expires>Date.now();}
export function sameOrigin(req:Request){const expected=process.env.CMS_ORIGIN||new URL(req.url).origin;return req.headers.get('origin')===expected;}
export async function login(email:string,password:string){
 const d=database(),now=Date.now();const attempt=d.prepare('SELECT count,expires FROM attempts WHERE id=?').get('login') as {count:number;expires:number}|undefined;
 if(attempt&&attempt.expires>now&&attempt.count>=8)return 'Too many attempts. Try again in 15 minutes.';
 const encoded=process.env.ADMIN_PASSWORD_HASH||'';const [salt,hash]=encoded.split(':');if(!salt||!hash||!process.env.ADMIN_EMAIL)return 'Admin login is not configured.';
 const actual=scryptSync(password,salt,64),expected=Buffer.from(hash,'hex');
 const valid=actual.length===expected.length&&timingSafeEqual(actual,expected)&&email.toLowerCase()===process.env.ADMIN_EMAIL.toLowerCase();
 if(!valid){d.prepare('INSERT OR REPLACE INTO attempts VALUES (?,?,?)').run('login',attempt&&attempt.expires>now?attempt.count+1:1,attempt&&attempt.expires>now?attempt.expires:now+900000);return 'Email or password is incorrect.';}
 d.prepare('DELETE FROM attempts WHERE id=?').run('login');d.prepare('DELETE FROM sessions WHERE expires<?').run(now);
 const token=randomBytes(32).toString('hex');d.prepare('INSERT INTO sessions VALUES (?,?)').run(digest(token),now+8*3600000);
 (await cookies()).set('ajeya_admin',token,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:28800});return null;
}
export async function logout(){const jar=await cookies(),token=jar.get('ajeya_admin')?.value;if(token)database().prepare('DELETE FROM sessions WHERE token=?').run(digest(token));jar.delete('ajeya_admin');}
export function customers():Customer[]{return (database().prepare('SELECT data FROM customers').all() as {data:string}[]).map(r=>JSON.parse(r.data) as Customer).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));}
export function saveCustomer(c:Customer){database().prepare('INSERT INTO customers VALUES (?,?)').run(c.id,JSON.stringify(c));}
export function validateCustomer(v:Record<string,unknown>):Customer|string{
 const text=(key:string,max:number)=>typeof v[key]==='string'?(v[key] as string).replace(/\s+/g,' ').trim().slice(0,max):'';
 const c={id:randomBytes(12).toString('hex'),createdAt:new Date().toISOString(),company:text('company',160),mobile:text('mobile',10),altMobile:text('altMobile',10),email:text('email',200),contactPerson:text('contactPerson',100),subType:text('subType',60),gst:text('gst',15).toUpperCase(),pan:text('pan',10).toUpperCase(),pincode:text('pincode',6),city:text('city',100),address:text('address',400)};
 if(!c.company)return 'Please enter the company name.';
 if(!/^[6-9]\d{9}$/.test(c.mobile))return 'Please enter a valid 10-digit mobile number.';
 if(c.altMobile&&!/^[6-9]\d{9}$/.test(c.altMobile))return 'Please enter a valid 10-digit alternate mobile number.';
 if(c.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))return 'Please enter a valid email address.';
 if(c.gst&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(c.gst))return 'Please enter a valid 15-character GST number.';
 if(c.pan&&!/^[A-Z]{5}\d{4}[A-Z]$/.test(c.pan))return 'Please enter a valid 10-character PAN number.';
 if(c.pincode&&!/^\d{6}$/.test(c.pincode))return 'Please enter a valid 6-digit pincode.';
 return c;
}
export function validateEntry(v:Record<string,unknown>):Entry|null{
 const text=(key:string,max:number)=>typeof v[key]==='string'?(v[key] as string).trim().slice(0,max):'';
 const e={id:text('id',100)||randomBytes(12).toString('hex'),kind:v.kind,slug:text('slug',100),title:text('title',160),excerpt:text('excerpt',400),category:text('category',60),image:text('image',200),date:text('date',10),published:v.published===true,body:text('body',40000)};
 if(!['blog','gallery'].includes(String(e.kind))||!e.title||!e.excerpt||!e.category||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.slug)||!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!Number.isFinite(Date.parse(e.date))||!/^\/(?:images\/[a-zA-Z0-9._-]+|api\/media\/[a-f0-9]+)$/.test(e.image)||e.kind==='blog'&&!e.body)return null;
 return e as Entry;
}
