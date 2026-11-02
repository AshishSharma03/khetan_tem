import InnerHeader from '../components/InnerHeader';
import '../inner-pages.css';
export const metadata={title:'Scan to Register | Khetan Ajeya',robots:{index:false,follow:false}};
export default function Qr(){return <><InnerHeader/><main className="qr-page qr-display"><span className="editorial-kicker">PARTNER WITH KHETAN AJEYA</span><h1>Scan to<br/><em>register.</em></h1><img src="/api/qr" alt="QR code for the customer registration form" width={320} height={320}/><a href="/customer-registration">Or open the form here ↗</a></main></>}
