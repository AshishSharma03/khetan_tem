'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {ArrowUpRight,X} from 'lucide-react';
import ContactForm from '../contact/ContactForm';

export default function EnquiryModal(){
 const pathname=usePathname();
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>setOpen(false),[pathname]);
 useEffect(()=>{
  const el=dialog.current;if(!el)return;
  if(!open){if(el.open)el.close();return;}
  const previous=document.body.style.overflow;
  el.showModal();document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=previous;if(el.open)el.close();trigger.current?.focus({preventScroll:true})};
 },[open]);
 if(pathname.startsWith('/effred_test_kit')||pathname.startsWith('/Admin')||pathname==='/contact'||pathname==='/qr')return null;
 return <><button ref={trigger} className="enquiry-side-tab" onClick={()=>setOpen(true)} aria-haspopup="dialog" aria-controls="quick-enquiry">Enquiry now <ArrowUpRight size={17}/></button><dialog id="quick-enquiry" ref={dialog} className="quick-enquiry" aria-labelledby="enquiry-title" onCancel={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)setOpen(false)}}}><button type="button" className="enquiry-close" autoFocus aria-label="Close enquiry" onClick={()=>setOpen(false)}><X size={22}/></button><span className="eyebrow">LET’S TALK ABOUT YOUR PROJECT</span><h2 id="enquiry-title">Enquiry now</h2><p className="enquiry-intro">Tell us what you’re planning. We’ll help you explore the options.</p>{open&&<ContactForm/>}</dialog></>;
}
