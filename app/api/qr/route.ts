import QRCode from 'qrcode';
export const runtime='nodejs';
const color={dark:'#173c42',light:'#ffffff'};

// The QR always points at the host serving this request, so it stays correct on any domain.
export async function GET(req:Request){
 const host=req.headers.get('x-forwarded-host')||req.headers.get('host')||new URL(req.url).host;
 const protocol=req.headers.get('x-forwarded-proto')||new URL(req.url).protocol.replace(':','');
 const url=`${protocol}://${host}/customer-registration`;
 if(new URL(req.url).searchParams.has('download')){
  const png=await QRCode.toBuffer(url,{type:'png',width:1024,margin:2,errorCorrectionLevel:'M',color});
  return new Response(new Uint8Array(png),{headers:{'Content-Type':'image/png','Content-Disposition':'attachment; filename="khetan-ajeya-registration-qr.png"','Cache-Control':'no-store'}});
 }
 const svg=await QRCode.toString(url,{type:'svg',margin:1,errorCorrectionLevel:'M',color});
 return new Response(svg,{headers:{'Content-Type':'image/svg+xml','Cache-Control':'no-store'}});
}
