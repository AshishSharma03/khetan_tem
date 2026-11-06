import 'server-only';
import {cookies} from 'next/headers';
import {backendUrl} from './backend';
import seed from '../content/posts.json';
export type Entry={id:string;kind:'blog'|'gallery';slug:string;title:string;excerpt:string;category:string;image:string;date:string;published:boolean;body:string};
export type Customer={id:string;createdAt:string;company:string;mobile:string;altMobile:string;email:string;contactPerson:string;subType:string;gst:string;pan:string;pincode:string;city:string;address:string};
// Keeps public pages up if the API is unreachable.
const fallback=():Entry[]=>seed.filter(p=>p.published).map(p=>({...p,id:p.slug,kind:'blog' as const}));
export async function entries():Promise<Entry[]>{
 try{const res=await fetch(backendUrl+'/api/public/entries',{cache:'no-store',signal:AbortSignal.timeout(5000)});if(!res.ok)throw Error(`API ${res.status}`);return await res.json();}
 catch(e){console.error('Could not load posts',e);return fallback();}
}
export async function adminData():Promise<{entries:Entry[];customers:Customer[];qrEnabled:boolean}|null>{
 const token=(await cookies()).get('ajeya_admin')?.value;if(!token)return null;
 try{const res=await fetch(backendUrl+'/api/admin/data',{cache:'no-store',headers:{Cookie:`ajeya_admin=${token}`},signal:AbortSignal.timeout(5000)});return res.ok?await res.json():null;}
 catch(e){console.error('Could not load admin data',e);return null;}
}
// Public QR/registration switch, controlled from the admin. Defaults to on if the API is unreachable.
export async function publicConfig():Promise<{qrEnabled:boolean}>{
 try{const res=await fetch(backendUrl+'/api/public/config',{cache:'no-store',signal:AbortSignal.timeout(5000)});if(!res.ok)throw Error();return await res.json();}
 catch{return {qrEnabled:true};}
}
