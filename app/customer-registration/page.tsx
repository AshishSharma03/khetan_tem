import InnerHeader from '../components/InnerHeader';
import CustomerForm from './CustomerForm';
import {notFound} from 'next/navigation';
import {publicConfig} from '../../lib/cms';
import '../inner-pages.css';
export const dynamic='force-dynamic';
export const metadata={title:'Customer Registration | Khetan Ajeya',robots:{index:false,follow:false}};
export default async function CustomerRegistration(){if(!(await publicConfig()).qrEnabled)notFound();return <><InnerHeader/><main className="qr-page"><section className="enquiry-panel"><span className="editorial-kicker">PARTNER WITH KHETAN AJEYA</span><h2>Customer<br/><em>registration.</em></h2><CustomerForm/></section></main></>}
