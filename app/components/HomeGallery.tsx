'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,Pause,Play} from 'lucide-react';
const photos=[
 {file:'glass-house-sunset.jpg',title:'Glass & golden light',alt:'Glass-fronted home beside a pool at sunset'},
 {file:'coastal-sliding-doors.jpg',title:'A coastal opening',alt:'Glazed sliding doors overlooking a coastal terrace'},
 {file:'pool-house-evening.jpg',title:'After the sun sets',alt:'Illuminated poolside home at dusk'},
 {file:'pool-house-perspectives.jpg',title:'Four perspectives',alt:'Four views of a tropical glass pool house'},
];
export default function HomeGallery(){
 const track=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0);
 const [auto,setAuto]=useState(true);
 const resumeAt=useRef(0);
 const activeRef=useRef(0);
 activeRef.current=active;
 useEffect(()=>{
  const el=track.current,section=el?.closest('section');if(!el||!section)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');let visible=false;let nextAt=Date.now()+3600;
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&!visible)nextAt=Date.now()+3600;visible=entry.isIntersecting},{threshold:.35});observer.observe(section);
  const timer=setInterval(()=>{if(!auto||!visible||Date.now()<Math.max(resumeAt.current,nextAt)||document.hidden||media.matches)return;nextAt=Date.now()+3600;const i=(activeRef.current+1)%photos.length;const slide=el.children[i] as HTMLElement;el.scrollTo({left:slide.offsetLeft-el.offsetLeft-(el.clientWidth-slide.clientWidth)/2,behavior:'smooth'});},200);
  return()=>{clearInterval(timer);observer.disconnect()};
 },[auto]);
 useEffect(()=>{
  const el=track.current;if(!el)return;let frame=0;
  const update=()=>{frame=0;const box=el.getBoundingClientRect(),center=box.left+box.width/2;let closest=0,best=Infinity;
   el.querySelectorAll<HTMLElement>('.lens-slide').forEach((slide,i)=>{const r=slide.getBoundingClientRect();const distance=Math.abs(r.left+r.width/2-center);if(distance<best){best=distance;closest=i}const focus=Math.max(0,1-distance/(r.width*1.15));slide.style.setProperty('--focus',String(focus));});setActive(closest);
  };
  const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
  const wheel=(event:WheelEvent)=>{if(event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?el.clientWidth:1);if((delta>0&&el.scrollLeft<el.scrollWidth-el.clientWidth-2)||(delta<0&&el.scrollLeft>2)){event.preventDefault();el.scrollLeft+=delta;}};
  const resize=new ResizeObserver(queue);resize.observe(el);update();el.addEventListener('scroll',queue,{passive:true});el.addEventListener('wheel',wheel,{passive:false});return()=>{resize.disconnect();cancelAnimationFrame(frame);el.removeEventListener('scroll',queue);el.removeEventListener('wheel',wheel)};
 },[]);
 useEffect(()=>{
  const section=track.current?.closest('section');if(!section)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');const animations:Animation[]=[];
  const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)return;observer.disconnect();if(media.matches)return;section.querySelectorAll('.lens-heading .eyebrow,.lens-heading h2,.lens-heading p,.lens-heading>a').forEach((el,i)=>animations.push(el.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:750,delay:i*110,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'})))},{threshold:.2});observer.observe(section);
  const stop=()=>{if(media.matches)animations.forEach(a=>a.cancel())};media.addEventListener('change',stop);return()=>{observer.disconnect();animations.forEach(a=>a.cancel());media.removeEventListener('change',stop)};
 },[]);
 const go=(i:number)=>{resumeAt.current=Date.now()+4000;const el=track.current;const slide=el?.children[i] as HTMLElement|undefined;if(!el||!slide)return;el.scrollTo({left:slide.offsetLeft-el.offsetLeft-(el.clientWidth-slide.clientWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
 return <section className="home-lens-gallery" aria-labelledby="home-gallery-title"><div className="lens-heading"><div><span className="eyebrow">THE AJEYA GALLERY</span><h2 id="home-gallery-title">Spaces worth <em>looking into.</em></h2><p>Slim frames. Open views. A collection of architectural possibilities.</p></div><a className="text-link" href="/gallery">View gallery <ArrowUpRight size={18}/></a></div><div ref={track} className="lens-track" role="region" aria-label="Architectural inspiration gallery" tabIndex={0} onPointerDown={()=>{resumeAt.current=Date.now()+4000}} onWheel={()=>{resumeAt.current=Date.now()+4000}} onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){resumeAt.current=Date.now()+4000;e.preventDefault();go(Math.max(0,Math.min(photos.length-1,active+(e.key==='ArrowRight'?1:-1))))}}}>{photos.map((photo,i)=><div className="lens-slide" key={photo.file} role="group" aria-label={`${i+1} of ${photos.length}: ${photo.title}`}><button className="lens-photo" aria-label={`Focus ${photo.title}`} aria-pressed={active===i} onClick={()=>go(i)} onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))go(i)}}><img src={'/images/'+photo.file} alt={photo.alt} loading="lazy" width={1376} height={768}/><span className="lens-image-title"><small>0{i+1} / ARCHITECTURAL INSPIRATION</small>{photo.title}<ArrowUpRight size={24}/></span></button></div>)}</div><div className="lens-controls"><span className="lens-counter" aria-live={auto?"off":"polite"}>0{active+1}<i/>0{photos.length}</span><div className="lens-pagination" aria-label="Choose a gallery image">{photos.map((photo,i)=><button key={photo.file} aria-label={`Show ${photo.title}`} aria-pressed={active===i} onClick={()=>go(i)}><span/></button>)}</div><div><button aria-label={auto?"Pause gallery autoplay":"Start gallery autoplay"} aria-pressed={auto} onClick={()=>setAuto(v=>!v)}>{auto?<Pause size={18}/>:<Play size={18}/>}</button><button aria-label="Previous gallery image" onClick={()=>go((active-1+photos.length)%photos.length)}><ArrowLeft size={20}/></button><button aria-label="Next gallery image" onClick={()=>go((active+1)%photos.length)}><ArrowRight size={20}/></button></div></div></section>
}
