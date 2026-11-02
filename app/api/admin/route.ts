import {authenticated,database,entries,login,logout,sameOrigin,validateEntry} from '../../../lib/cms';
export const runtime='nodejs';
export async function POST(req:Request){
 if(!sameOrigin(req))return Response.json({error:'Invalid origin'},{status:403});
 if(Number(req.headers.get('content-length'))>100000)return Response.json({error:'Request too large'},{status:413});
 let data;try{const raw=await req.text();if(raw.length>100000)throw Error();data=JSON.parse(raw);}catch{return Response.json({error:'Invalid request'},{status:400});}
 if(data.action==='login'){if(typeof data.email!=='string'||typeof data.password!=='string'||data.password.length>256)return Response.json({error:'Invalid credentials'},{status:400});const error=await login(data.email,data.password);return Response.json(error?{error}:{ok:true},{status:error?401:200});}
 if(!await authenticated())return Response.json({error:'Please log in'},{status:401});
 if(data.action==='logout'){await logout();return Response.json({ok:true});}
 if(data.action==='delete'){if(typeof data.id!=='string')return Response.json({error:'Invalid post'},{status:400});database().prepare('DELETE FROM entries WHERE id=?').run(data.id);return Response.json({ok:true});}
 if(data.action==='deleteCustomer'){if(typeof data.id!=='string')return Response.json({error:'Invalid customer'},{status:400});database().prepare('DELETE FROM customers WHERE id=?').run(data.id);return Response.json({ok:true});}
 if(data.action==='save'){const entry=validateEntry(data.entry||{});if(!entry)return Response.json({error:'Complete all fields. Use a valid slug, date and uploaded image.'},{status:400});if(entries().some(e=>e.id!==entry.id&&e.slug===entry.slug&&e.kind===entry.kind))return Response.json({error:'This URL slug already exists.'},{status:409});database().prepare('INSERT OR REPLACE INTO entries VALUES (?,?)').run(entry.id,JSON.stringify(entry));return Response.json({ok:true,id:entry.id});}
 return Response.json({error:'Unknown action'},{status:400});
}
