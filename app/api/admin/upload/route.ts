import {randomBytes} from 'node:crypto';
import sharp from 'sharp';
import {authenticated,database,sameOrigin} from '../../../../lib/cms';
export const runtime='nodejs';
export async function POST(req:Request){
 if(!sameOrigin(req)||!await authenticated())return Response.json({error:'Please log in'},{status:403});
 if(Number(req.headers.get('content-length'))>8500000)return Response.json({error:'Use an image smaller than 8 MB'},{status:413});
 try{const form=await req.formData(),file=form.get('image');if(!(file instanceof File)||file.size>8000000||!['image/jpeg','image/png','image/webp'].includes(file.type))return Response.json({error:'Upload a JPG, PNG or WebP under 8 MB'},{status:400});
 const output=await sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25000000}).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer();const id=randomBytes(16).toString('hex');database().prepare('INSERT INTO media VALUES (?,?)').run(id,output);return Response.json({url:`/api/media/${id}`});
 }catch{return Response.json({error:'Image could not be processed'},{status:400});}
}
