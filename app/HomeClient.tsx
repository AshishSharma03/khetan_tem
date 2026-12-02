'use client';
import DifferenceWheel from './components/DifferenceWheel';
import {PhoneLinks,SocialLinks} from './components/ContactLinks';

import { useEffect, useRef, useState } from 'react';
import CoastalHero from './components/CoastalHero';
import DoorSection from './components/DoorSection';
import HomeGallery from './components/HomeGallery';
import { ArrowUpRight, ArrowRight, ArrowDown, ChevronLeft, ChevronRight, Download, Menu, X, Plus, Minus, MoveHorizontal, Layers, ShieldCheck, ScanLine, Instagram, Facebook, Linkedin } from 'lucide-react';

import { products } from './products';
function Brand() { return <a className="brand" href="#" aria-label="Ajeya home"><img className="original-logo" src="/brand/ajeya-current-logo.png" alt="Khetan Ajeya — Redefining System Aluminium" width={1924} height={1832}/></a>; }
export default function Home({latestPosts,showQr=true}:{latestPosts:{slug:string;title:string;excerpt:string;image:string;date:string}[];showQr?:boolean}) {
  const [activeSection,setActiveSection]=useState('');
  useEffect(()=>{
    let frame=0;
    const update=()=>{frame=0;const line=(document.querySelector('header')?.getBoundingClientRect().bottom||90)+60;const id=['home','story','systems','difference'].find(id=>{const el=document.getElementById(id);if(!el)return false;const r=el.getBoundingClientRect();return r.top<=line&&r.bottom>line;});setActiveSection(id||'');};
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
    update();window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue)};
  },[]);
  const [filter,setFilter] = useState('All systems'); const [menu,setMenu] = useState(false); const [selected,setSelected] = useState<typeof products[number] | null>(null); const [faq,setFaq] = useState<number|null>(0); const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{ const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:0.08}); document.querySelectorAll('.reveal').forEach(el=>observer.observe(el)); return ()=>observer.disconnect(); },[filter]);
  useEffect(()=>{if(selected){dialog.current?.showModal(); document.body.style.overflow='hidden';}else{dialog.current?.close(); document.body.style.overflow='';}return ()=>{document.body.style.overflow='';};},[selected]);
  const sysList = products.filter(p=>filter==='All systems'||p.category===filter);
  const sysMarquee = sysList.length>6;
  const sysHalf = Math.ceil(sysList.length/2);
  const sysRows = [sysList.slice(0,sysHalf), sysList.slice(sysHalf)];
  // Mobile only: keep the two-row auto-scroll (opposite directions) AND allow finger-swiping.
  // We drive scrollLeft each frame and pause while the user is touching, resuming shortly after.
  // The 3x duplicated track lets us wrap seamlessly by one set's period.
  useEffect(()=>{
    if(!sysMarquee) return;
    if(!matchMedia('(max-width:700px)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rows=Array.from(document.querySelectorAll<HTMLElement>('.system-marquee .marquee-row'));
    const cleanups:(()=>void)[]=[];
    rows.forEach((row,idx)=>{
      const track=row.querySelector<HTMLElement>('.marquee-track');
      if(!track) return;
      const dir=idx===0?1:-1;
      const period=()=>{const k=track.children;const n=Math.round(k.length/3);const a=k[0] as HTMLElement,b=k[n] as HTMLElement;return (n>0&&b)?b.offsetLeft-a.offsetLeft:track.scrollWidth/3;};
      row.scrollLeft=period();
      let touching=false,resumeAt=0,raf=0,last=performance.now();
      const down=()=>{touching=true};
      const up=()=>{touching=false;resumeAt=performance.now()+1400};
      row.addEventListener('pointerdown',down,{passive:true});
      row.addEventListener('pointerup',up,{passive:true});
      row.addEventListener('pointercancel',up,{passive:true});
      row.addEventListener('touchstart',down,{passive:true});
      row.addEventListener('touchend',up,{passive:true});
      const tick=(now:number)=>{
        const dt=Math.min((now-last)/1000,.05);last=now;const w=period();
        if(w>0){
          if(!touching&&now>=resumeAt)row.scrollLeft+=dir*38*dt;
          if(row.scrollLeft>=2*w)row.scrollLeft-=w;
          else if(row.scrollLeft<w)row.scrollLeft+=w;
        }
        raf=requestAnimationFrame(tick);
      };
      raf=requestAnimationFrame(tick);
      cleanups.push(()=>{cancelAnimationFrame(raf);row.removeEventListener('pointerdown',down);row.removeEventListener('pointerup',up);row.removeEventListener('pointercancel',up);row.removeEventListener('touchstart',down);row.removeEventListener('touchend',up)});
    });
    return ()=>cleanups.forEach(c=>c());
  },[sysMarquee,filter]);
  const sysCard = (p:typeof products[number],k:string,dup=false)=><a key={k} className={dup?"product-card dup":"product-card"} aria-hidden={dup||undefined} tabIndex={dup?-1:undefined} href={`/catalogue#${p.slug}`} aria-label={`${p.series} ${p.type} — view in catalogue`}><div className="product-image"><img src={`/images/${p.image}`} alt={`${p.series} ${p.type} architectural inspiration`} loading="lazy"/><span className="product-category">{p.category} system</span><span className="product-arrow"><ArrowUpRight size={23}/></span></div><div className="product-info"><div><span className="product-number">{p.series}</span><h3>{p.type}</h3></div><span className="product-index">{String(products.indexOf(p)+1).padStart(2,'0')}</span></div></a>;
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header><div className="header-inner"><Brand/><nav className={menu?'nav open':'nav'} aria-label="Main navigation">{[['Home','home'],['Our story','story'],['Our systems','systems'],['Why Ajeya','difference']].map(([label,id])=><a key={id} aria-current={activeSection===id?"location":undefined} href={`#${id}`} onClick={()=>setMenu(false)}>{label}</a>)}<a href="/blog">Blog</a><a href="/gallery">Gallery</a><a href="/catalogue">Catalogue <ArrowUpRight size={13}/></a></nav><a className="header-cta" href="/contact">Let’s talk <ArrowUpRight size={17}/></a><button className="menu-toggle" aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div></header>
    <main id="main">
      <CoastalHero showQr={showQr}/>
      <DoorSection/>
      <section id="systems" className="systems section-wrap"><div className="section-heading reveal"><div><div className="eyebrow"><span/> THE SYSTEM RANGE</div><h2>Find the right opening.</h2></div><p>Thirteen systems across four families.<br/>Select a profile to see its technical details.</p></div><div className="collection-bar"><div className="filters" role="group" aria-label="Filter systems">{['All systems','Sliding','Casement','Sliding-Folding','Partition'].map(f=><button key={f} aria-pressed={filter===f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}{f==='All systems'&&<sup>13</sup>}</button>)}</div><div className="collection-bar-right"><span className="collection-count">THE ARCHITECTURE COLLECTION</span></div></div>{sysMarquee?<div className="system-marquee" aria-label="System range"><div className="marquee-row"><div className="marquee-track">{[...sysRows[0],...sysRows[0],...sysRows[0]].map((p,i)=>sysCard(p,p.slug+'-a'+i,i>=sysRows[0].length))}</div></div><div className="marquee-row rev"><div className="marquee-track">{[...sysRows[1],...sysRows[1],...sysRows[1]].map((p,i)=>sysCard(p,p.slug+'-b'+i,i>=sysRows[1].length))}</div></div></div>:<div className="product-grid">{sysList.map(p=>sysCard(p,p.slug))}</div>}<a className="text-link catalogue-link" href="/catalogue">Explore the complete catalogue <Download size={17}/></a></section>
      <DifferenceWheel/>
      <section className="material-story section-wrap"><div className="material-photo"><img src="/images/glass-house-sunset.jpg" alt="Floor-to-ceiling glazing framing a warm living room beside a pool at sunset" loading="lazy"/><span>COLOUR & SURFACE</span></div><div className="material-copy"><div className="eyebrow">FINISH OPTIONS</div><h2>Get the finish<br/><em>right for your room.</em></h2><p>Compare a sample alongside your flooring, walls and hardware. Ask our team about shades and availability for your selected system.</p><div className="material-options">{[['anodized','Anodized','A metallic surface finish.'],['powder','Powder-coated','A coated colour finish.'],['wood','Wood finish','A wood-look surface on aluminium.']].map(([id,title,copy])=><div key={id}><i className={'material-swatch '+id}/><div><h3>{title}</h3><p>{copy}</p></div></div>)}</div><a className="text-link" href="/catalogue">Explore finishes & systems <ArrowUpRight size={18}/></a><small>Finish samples are illustrative. Confirm the final shade before ordering.</small><div className="material-process"><span>FROM RAW MATERIAL TO REFINED DETAIL</span><p>Aluminium extrusion <span aria-hidden="true">&middot;</span> Testing <span aria-hidden="true">&middot;</span> Powder coating <span aria-hidden="true">&middot;</span> Anodising</p></div></div></section><section className="faq section-wrap"><div className="reveal"><div className="eyebrow"><span/> BEFORE YOU ENQUIRE</div><h2>A few useful answers.</h2></div><div className="faq-list">{[{q:'Which system is right for my space?',a:'Our Architectural Series spans four families — sliding, casement, sliding-folding and partition systems — covering windows, doors, folding glass walls and internal glass partitions. The right choice depends on your opening dimensions, preferred operation and glazing. Share your project with our team to discuss a suitable system.'},{q:'What finishes can I choose from?',a:'The catalogue lists anodized, powder coating and wood finishes. Contact the team to discuss the available colours and finish options for your selected system.'},{q:'Where can I find technical specifications?',a:'Select any system above to view its original catalogue specification sheet, including profile details, glazing ranges and technical drawings. Explore our online catalogue to browse all thirteen systems.'}].map((item,i)=><div className="faq-item" key={item.q}><button aria-expanded={faq===i} aria-controls={`faq-${i}`} onClick={()=>setFaq(faq===i?null:i)}>{item.q}{faq===i?<Minus size={18}/>:<Plus size={18}/>}</button><div id={`faq-${i}`} className={`faq-answer ${faq===i?'expanded':''}`}><div><p>{item.a}</p></div></div></div>)}</div></section>
      <HomeGallery/>
      {latestPosts.length>0&&<section className="section-wrap home-journal"><div className="section-heading"><div><div className="eyebrow">FROM THE AJEYA JOURNAL</div><h2>Our latest stories.</h2></div><a className="text-link" href="/blog">View all stories <ArrowUpRight size={18}/></a></div><div className="home-journal-grid">{latestPosts.map(p=><a className="home-journal-card" key={p.slug} href={`/blog/${p.slug}`}><img src={p.image} alt={p.title} loading="lazy"/><div><time dateTime={p.date}>{p.date}</time><h3>{p.title}</h3><p>{p.excerpt}</p><span>Read story ?</span></div></a>)}</div></section>}
      <section id="contact" className="contact"><div className="contact-inner reveal"><div><div className="eyebrow light"><span/> TALK TO THE TEAM</div><h2>Have an opening<br/><em>in mind?</em></h2><p>Share your opening sizes, project city and preferred system.<br/>We can help you work through the options.</p></div><a href="/contact" className="contact-circle">Let’s talk<ArrowUpRight size={32}/></a></div><div className="contact-details"><a href="mailto:sales@khetangroup.net">sales@khetangroup.net <ArrowUpRight size={16}/></a><span>Jamshedpur, Jharkhand · India</span></div></section>
    </main>
    <dialog ref={dialog} className="product-dialog" onCancel={()=>setSelected(null)} onClick={e=>{if(e.target===dialog.current)setSelected(null);}}>{selected&&<><div className="dialog-header"><div><span className="eyebrow">THE ARCHITECTURAL SERIES</span><h2>{selected.series} — {selected.type}</h2></div><button autoFocus aria-label="Close specifications" onClick={()=>setSelected(null)}><X/></button></div><p>{selected.text}</p><p className="dialog-note">Detailed profiles and technical drawings are shared on request.</p><a className="button teal" href="/contact">Request technical details — let’s talk <ArrowUpRight size={18}/></a></>}</dialog>
  </>;
}
