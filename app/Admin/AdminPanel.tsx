'use client';
import {useState} from 'react';
import {Eye,EyeOff} from 'lucide-react';
import {useRouter} from 'next/navigation';
import type {Customer} from '../../lib/cms';
import Popup,{formProblem,type PopupState} from '../components/Popup';
const COLUMNS:[keyof Customer,string,string][]=[['company','Company Name','Company Name *'],['mobile','Mobile','Mobile *'],['altMobile','Alternate Mobile','Alternate Mobile'],['email','Email','Email'],['contactPerson','Contact Person','Contact Person'],['subType','Sub Type','Sub Type'],['gst','GST Number','GST Number'],['pan','PAN Number','PAN Number'],['pincode','Pincode','Pincode'],['city','City','City'],['address','Address','Address']];
const submitted=(c:Customer)=>new Date(c.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'});
const stamp=()=>new Date().toISOString().slice(0,10);
function save(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
// Excel headers match the customer import template so a download can be imported back; Submitted is added last.
async function downloadExcel(rows:Customer[]){
 const {default:ExcelJS}=await import('exceljs');
 const book=new ExcelJS.Workbook(),sheet=book.addWorksheet('Customers');
 sheet.columns=[...COLUMNS.map(([key,,header])=>({header,key,width:key==='address'?40:20})),{header:'Submitted',key:'submitted',width:24}];
 sheet.getRow(1).font={bold:true};
 rows.forEach(c=>sheet.addRow({...c,submitted:submitted(c)}));
 save(new Blob([await book.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),`customer-registrations-${stamp()}.xlsx`);
}
async function downloadPdf(rows:Customer[]){
 const [{jsPDF},{default:autoTable}]=await Promise.all([import('jspdf'),import('jspdf-autotable')]);
 const doc=new jsPDF({orientation:'landscape',format:'a4'});
 doc.setFontSize(14);doc.text('Customer registrations',14,14);
 autoTable(doc,{startY:20,head:[['Submitted',...COLUMNS.map(([,label])=>label)]],body:rows.map(c=>[submitted(c),...COLUMNS.map(([key])=>c[key])]),styles:{fontSize:6.5,cellPadding:1.5},headStyles:{fillColor:[8,127,125]}});
 save(doc.output('blob'),`customer-registrations-${stamp()}.pdf`);
}
export default function AdminPanel({loggedIn,initialCustomers}:{loggedIn:boolean;initialCustomers:Customer[]}){
 const router=useRouter();const [showPassword,setShowPassword]=useState(false);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [popup,setPopup]=useState<PopupState|null>(null);
 async function submit(data:object,success:string){setBusy(true);setMessage('');try{const res=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const json=await res.json();if(!res.ok)throw Error(json.error||'Request failed');setMessage(success);router.refresh();}catch(e){setMessage(e instanceof Error?e.message:'Request failed');}finally{setBusy(false);}}
 async function download(run:(rows:Customer[])=>Promise<void>){setBusy(true);setMessage('');try{await run(initialCustomers);}catch{setMessage('Download failed. Please try again.');}finally{setBusy(false);}}
 return <main className="studio"><div className="studio-top"><a href="/"><img src="/brand/ajeya-current-logo.png" alt="AJEYA"/></a><div><span>CUSTOMER REGISTRATIONS</span><h1>Admin Panel</h1></div>{loggedIn&&<button disabled={busy} onClick={()=>submit({action:'logout'},'Signed out')}>Log out</button>}</div>{!loggedIn?<section className="studio-login"><h2>Welcome back.</h2><p>Sign in to view customer registrations.</p><form noValidate onSubmit={e=>{e.preventDefault();const problem=formProblem(e.currentTarget);if(problem){setPopup(problem);return}const f=new FormData(e.currentTarget);submit({action:'login',email:f.get('email'),password:f.get('password')},'Signed in')}}><label>Email<input name="email" type="email" autoComplete="username" required/></label><label htmlFor="admin-password">Password<span className="studio-password"><input id="admin-password" name="password" type={showPassword?'text':'password'} autoComplete="current-password" required/><button className="password-toggle" type="button" aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label><button disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form><p role="status">{message}</p></section>:<><p className="studio-message" role="status">{message}</p><section className="studio-customers"><div className="studio-list-heading" style={{flexWrap:'wrap'}}><h2>Registered customers ({initialCustomers.length})</h2><div className="studio-actions"><button disabled={busy||!initialCustomers.length} onClick={()=>download(downloadExcel)}>Download Excel</button><button disabled={busy||!initialCustomers.length} onClick={()=>download(downloadPdf)}>Download PDF</button></div></div>{initialCustomers.length===0?<p>No registrations yet.</p>:<table><thead><tr><th>Submitted</th>{COLUMNS.map(([key,label])=><th key={key}>{label}</th>)}<th/></tr></thead><tbody>{initialCustomers.map(c=><tr key={c.id}><td>{submitted(c)}</td>{COLUMNS.map(([key])=><td className={key==='address'?'studio-wrap':''} key={key}>{c[key]||'—'}</td>)}<td><button className="studio-delete" disabled={busy} onClick={()=>setPopup({tone:'confirm',title:`Delete ${c.company}?`,message:'This cannot be undone.',confirmLabel:'Delete',onConfirm:()=>submit({action:'deleteCustomer',id:c.id},'Customer deleted')})}>Delete</button></td></tr>)}</tbody></table>}</section></>}<Popup popup={popup} onClose={()=>setPopup(null)}/></main>
}
