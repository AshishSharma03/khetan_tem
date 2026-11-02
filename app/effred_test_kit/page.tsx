import {authenticated,customers,entries} from '../../lib/cms';
import Admin from './Admin';
import './admin.css';
export const dynamic='force-dynamic';
export const metadata={title:'AJEYA Studio',robots:{index:false,follow:false}};
export default async function Page(){const loggedIn=await authenticated();return <Admin loggedIn={loggedIn} initialEntries={loggedIn?entries():[]} initialCustomers={loggedIn?customers():[]}/>;}
