import {adminData} from '../../lib/cms';
import AdminPanel from './AdminPanel';
import '../effred_test_kit/admin.css';
export const dynamic='force-dynamic';
export const metadata={title:'Admin Panel | Khetan Ajeya',robots:{index:false,follow:false}};
export default async function Page(){const data=await adminData();return <AdminPanel loggedIn={!!data} initialCustomers={data?.customers||[]}/>;}
