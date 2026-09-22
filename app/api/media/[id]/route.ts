import {database} from '../../../../lib/cms';
export const runtime='nodejs';
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;if(!/^[a-f0-9]{32}$/.test(id))return new Response(null,{status:404});const r=database().prepare('SELECT data FROM media WHERE id=?').get(id) as {data:Uint8Array}|undefined;return r?new Response(new Uint8Array(r.data),{headers:{'Content-Type':'image/webp','Cache-Control':'public,max-age=31536000,immutable','X-Content-Type-Options':'nosniff'}}):new Response(null,{status:404});}
