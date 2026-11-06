import {adminData} from '../../lib/cms';
import Admin from './Admin';
import './admin.css';
export const dynamic='force-dynamic';
export const metadata={title:'AJEYA Studio',robots:{index:false,follow:false}};
export default async function Page(){const data=await adminData();return <Admin loggedIn={!!data} initialEntries={data?.entries||[]} initialCustomers={data?.customers||[]} qrEnabled={data?.qrEnabled??true}/>;}
