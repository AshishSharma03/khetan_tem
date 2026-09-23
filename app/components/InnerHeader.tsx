 'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
export default function InnerHeader(){const pathname=usePathname();return <header className="inner-header"><Link href="/#home" aria-label="Ajeya home"><img src="/brand/ajeya-current-logo.png" alt="Khetan Ajeya"/></Link><nav aria-label="Main navigation">{[{href:'/',label:'Home'},{href:'/catalogue',label:'Catalogue'},{href:'/blog',label:'Journal'},{href:'/gallery',label:'Gallery'},{href:'/contact',label:"Let?s talk"}].map(item=><Link key={item.href} href={item.href==='/'?'/#home':item.href} aria-current={(pathname===item.href||(item.href==='/blog'&&pathname.startsWith('/blog/')))?'page':undefined}>{item.label}</Link>)}</nav></header>}
