'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {X} from 'lucide-react';
import './diwali.css';

// Auto-show the greeting until this date, then stop. Change or remove as the festival passes.
const SHOW_UNTIL='2026-11-16';

const HANG=[34,54,34];
const BOKEH=[
 {l:'14%',t:'60%',s:5,d:8,delay:0},{l:'25%',t:'34%',s:3,d:10,delay:1.4},
 {l:'78%',t:'42%',s:4,d:9,delay:0.6},{l:'68%',t:'66%',s:3,d:11,delay:2},
 {l:'42%',t:'72%',s:4,d:8.5,delay:1},{l:'55%',t:'30%',s:3,d:10.5,delay:1.8},
 {l:'87%',t:'62%',s:4,d:9.5,delay:0.3},{l:'9%',t:'40%',s:3,d:11.5,delay:2.4},
];

function HangLamp(){return <svg className="diwali-hang-lamp" viewBox="0 0 30 42" aria-hidden="true">
 <ellipse cx="15" cy="28" rx="12" ry="9" fill="#ff8a00" opacity="0.32"/>
 <path d="M4 24 Q15 42 26 24 Q15 30 4 24 Z" fill="url(#dmHangBowl)" stroke="#FFD77A" strokeWidth="0.6"/>
 <ellipse cx="15" cy="24" rx="11" ry="3" fill="#FFC14D"/>
 <path className="dmhf" d="M15 6 C20 15 23 20 15 28 C7 20 10 15 15 6 Z" fill="url(#dmHangFlame)"/>
</svg>;}

function Star({side}:{side:'is-left'|'is-right'}){return <svg className={`diwali-star ${side}`} viewBox="0 0 40 40" aria-hidden="true">
 <g fill="#d99a2b" stroke="#FFE7A6" strokeWidth="1">
  <rect x="9" y="9" width="22" height="22" rx="2"/>
  <rect x="9" y="9" width="22" height="22" rx="2" transform="rotate(45 20 20)"/>
 </g>
 <circle cx="20" cy="20" r="6.5" fill="#7c1710"/>
 <circle cx="20" cy="20" r="3" fill="#e4b23d"/>
</svg>;}

export default function DiwaliModal(){
 const pathname=usePathname();
 const dialog=useRef<HTMLDialogElement>(null);
 const [open,setOpen]=useState(false);
 const hidden=pathname.startsWith('/effred_test_kit')||pathname.startsWith('/Admin')||pathname==='/qr'||pathname==='/customer-registration';
 useEffect(()=>{
  if(hidden)return;
  const today=new Date().toISOString().slice(0,10);
  if(today>SHOW_UNTIL)return;
  const t=setTimeout(()=>setOpen(true),1100); // shows on every visit / refresh
  return()=>clearTimeout(t);
 },[hidden]);
 useEffect(()=>{
  const el=dialog.current;if(!el)return;
  if(!open){if(el.open)el.close();return;}
  const previous=document.body.style.overflow;
  el.showModal();document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=previous;if(el.open)el.close();};
 },[open]);
 if(hidden)return null;
 return <>
  {/* Decorative fonts for the greeting; loaded lazily and deduped by React. */}
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cinzel:wght@600;700&display=swap"/>
  <dialog ref={dialog} className="diwali-modal" aria-labelledby="diwali-title" onCancel={e=>{e.preventDefault();setOpen(false);}} onClick={e=>{if(e.target===e.currentTarget)setOpen(false);}}>
   <div className="diwali-card">
    {/* Shared SVG gradients */}
    <svg className="diwali-defs" aria-hidden="true"><defs>
     <linearGradient id="dmFlameOuter" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFF59D"/><stop offset="35%" stopColor="#FFB300"/><stop offset="75%" stopColor="#FF3D00"/><stop offset="100%" stopColor="#B71C1C"/></linearGradient>
     <linearGradient id="dmFlameInner" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFFFFF"/><stop offset="45%" stopColor="#FFF176"/><stop offset="100%" stopColor="#FF9800"/></linearGradient>
     <linearGradient id="dmBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9A1515"/><stop offset="40%" stopColor="#5B0505"/><stop offset="100%" stopColor="#230002"/></linearGradient>
     <linearGradient id="dmRim" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#FFC107"/><stop offset="30%" stopColor="#FFE082"/><stop offset="70%" stopColor="#FFB300"/><stop offset="100%" stopColor="#E65100"/></linearGradient>
     <linearGradient id="dmEmblem" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFD700"/><stop offset="100%" stopColor="#FF6F00"/></linearGradient>
     <linearGradient id="dmHangBowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFD77A"/><stop offset="100%" stopColor="#B4500A"/></linearGradient>
     <linearGradient id="dmHangFlame" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFF59D"/><stop offset="60%" stopColor="#FFB300"/><stop offset="100%" stopColor="#FF3D00"/></linearGradient>
    </defs></svg>

    <button type="button" className="diwali-close" autoFocus aria-label="Close greeting" onClick={()=>setOpen(false)}><X size={20}/></button>

    {/* Floating bokeh */}
    <div className="diwali-bokeh" aria-hidden="true">{BOKEH.map((b,i)=><span key={i} style={{left:b.l,top:b.t,width:b.s,height:b.s,animationDuration:`${b.d}s`,animationDelay:`${b.delay}s`}}/>)}</div>

    {/* Hanging lamp garland */}
    <div className="diwali-garland" aria-hidden="true">{HANG.map((len,i)=><div className="diwali-hang" key={i} style={{animationDelay:`${i*0.5}s`}}><div className="diwali-string" style={{height:len}}/><HangLamp/></div>)}</div>

    {/* Octagonal star ornaments */}
    <Star side="is-left"/><Star side="is-right"/>

    {/* Mandala + diya */}
    <div className="diwali-stage">
     <div className="diwali-glow"/>
     <div className="diwali-mandala-wrap">
      <svg className="diwali-mandala" viewBox="0 0 200 200" aria-hidden="true">
       <g transform="translate(100,100)" fill="none" stroke="currentColor">
        <circle r="94" strokeWidth="0.75" strokeDasharray="3 3"/>
        <circle r="82" strokeWidth="1.3"/>
        <circle r="46" strokeWidth="0.75"/>
       </g>
       <g transform="translate(100,100)" fill="currentColor">
        {Array.from({length:16},(_,i)=><path key={i} d="M 0,-80 C 11,-56 11,-28 0,0 C -11,-28 -11,-56 0,-80 Z" transform={`rotate(${i*22.5})`} opacity="0.55"/>)}
       </g>
       <g transform="translate(100,100)" fill="currentColor">
        {Array.from({length:12},(_,i)=><path key={i} d="M 0,-44 C 6,-30 6,-16 0,0 C -6,-16 -6,-30 0,-44 Z" transform={`rotate(${i*30})`} opacity="0.7"/>)}
       </g>
      </svg>
     </div>
     <div className="diwali-lamp">
      <svg className="diwali-flame" viewBox="0 0 50 90" aria-hidden="true">
       <path d="M25 0 C38 28 52 52 25 90 C-2 52 12 28 25 0 Z" fill="url(#dmFlameOuter)"/>
       <path d="M25 22 C32 42 42 60 25 86 C8 60 18 42 25 22 Z" fill="url(#dmFlameInner)"/>
       <ellipse cx="25" cy="72" rx="4.5" ry="11" fill="#FFFFFF" opacity="0.95"/>
      </svg>
      <svg className="diwali-diya" viewBox="0 0 220 110" aria-hidden="true">
       <path d="M10 32 C 45 105, 175 105, 210 32 C 155 50, 65 50, 10 32 Z" fill="url(#dmBody)" stroke="#FFD700" strokeWidth="1.8"/>
       <ellipse cx="110" cy="32" rx="100" ry="16" fill="url(#dmRim)" stroke="#FFA000" strokeWidth="1.2"/>
       <ellipse cx="110" cy="33" rx="84" ry="10" fill="#420600"/>
       <ellipse cx="110" cy="33" rx="68" ry="7" fill="#ff7700" opacity="0.75"/>
       <path d="M110 48 C 98 70, 88 78, 75 88" fill="none" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
       <path d="M110 48 C 122 70, 132 78, 145 88" fill="none" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
       <path d="M110 48 C 100 75, 95 85, 90 94" fill="none" stroke="#FFE082" strokeWidth="1.5" strokeLinecap="round"/>
       <path d="M110 48 C 120 75, 125 85, 130 94" fill="none" stroke="#FFE082" strokeWidth="1.5" strokeLinecap="round"/>
       <path d="M110 42 C 100 58, 100 75, 110 92 C 120 75, 120 58, 110 42 Z" fill="url(#dmEmblem)" stroke="#FFF8E1" strokeWidth="1"/>
       <path d="M110 55 C 104 60, 104 68, 110 74 C 116 68, 116 60, 110 55 Z" fill="#FFF3C4" opacity="0.85"/>
       <circle cx="110" cy="67" r="3.5" fill="#FFFFFF"/>
       <circle cx="110" cy="67" r="7.5" fill="none" stroke="#FFD700" strokeWidth="1"/>
      </svg>
     </div>
    </div>

    <span className="diwali-eyebrow">Wishing you &amp; your family</span>
    <h2 id="diwali-title" className="diwali-heading"><span className="dh-happy">Happy</span><span className="dh-script">Diwali</span></h2>
    <p className="diwali-sub">May the festival of lights brighten your life with happiness, prosperity, good health and joy.</p>
    <span className="diwali-brand">Khetan Ajeya</span>
   </div>
  </dialog>
 </>;
}
