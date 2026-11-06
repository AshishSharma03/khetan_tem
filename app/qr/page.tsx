import {Download,X} from 'lucide-react';
import {notFound} from 'next/navigation';
import {publicConfig} from '../../lib/cms';
import '../inner-pages.css';
export const dynamic='force-dynamic';
export const metadata={title:'Scan to Register | Khetan Ajeya',robots:{index:false,follow:false}};
export default async function Qr(){if(!(await publicConfig()).qrEnabled)notFound();return <main className="qr-display"><a className="qr-close" href="/" aria-label="Back to home"><X size={22}/></a><img className="qr-logo" src="/brand/ajeya-current-logo.png" alt="Khetan Ajeya" width={1924} height={1832}/><h1>Scan to <em>register.</em></h1><img src="/api/qr" alt="QR code for the customer registration form" width={320} height={320}/><div><a href="/api/qr?download=1" download><Download size={15}/> Download QR</a><a href="/customer-registration">Open the form ↗</a></div></main>}
