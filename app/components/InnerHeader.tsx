 'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Menu,X} from 'lucide-react';
import {usePathname} from 'next/navigation';
export default function InnerHeader(){const pathname=usePathname();const [open,setOpen]=useState(false);return <header className="inner-header"><Link href="/#home" aria-label="Ajeya home"><img src="/brand/ajeya-current-logo.png" alt="Khetan Ajeya"/></Link><button className="inner-menu-toggle" aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="inner-navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button><nav id="inner-navigation" className={open?"is-open":""} aria-label="Main navigation">{[{href:'/',label:'Home'},{href:'/catalogue',label:'Catalogue'},{href:'/blog',label:'Journal'},{href:'/gallery',label:'Gallery'},{href:'/contact',label:"Let’s talk"}].map(item=><Link onClick={()=>setOpen(false)} key={item.href} href={item.href==='/'?'/#home':item.href} aria-current={(pathname===item.href||(item.href==='/blog'&&pathname.startsWith('/blog/')))?'page':undefined}>{item.label}</Link>)}</nav></header>}
