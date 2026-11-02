import QRCode from 'qrcode';
export const runtime='nodejs';

// The QR always points at the host serving this request, so it stays correct on any domain.
export async function GET(req:Request){
 const host=req.headers.get('x-forwarded-host')||req.headers.get('host')||new URL(req.url).host;
 const protocol=req.headers.get('x-forwarded-proto')||new URL(req.url).protocol.replace(':','');
 const svg=await QRCode.toString(`${protocol}://${host}/customer-registration`,{type:'svg',margin:1,errorCorrectionLevel:'M',color:{dark:'#173c42',light:'#ffffff'}});
 return new Response(svg,{headers:{'Content-Type':'image/svg+xml','Cache-Control':'no-store'}});
}
