'use client';
// Homepage story section: content left, heading + looping film right.
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,Pause,Play} from 'lucide-react';

export default function DoorSection(){
 const section=useRef<HTMLElement>(null),video=useRef<HTMLVideoElement>(null),cols=useRef<HTMLDivElement>(null);
 const [paused,setPaused]=useState(false),[visible,setVisible]=useState(false),[loaded,setLoaded]=useState(false),[ended,setEnded]=useState(false),[reveal,setReveal]=useState(false);
 // Entrance reveal: slide the two halves in from opposite sides when the section enters view. Latches on, with a timeout fallback so content can never stay hidden.
 useEffect(()=>{
  const el=section.current;if(!el){setReveal(true);return}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setReveal(true);return}
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setReveal(true);io.disconnect()}},{threshold:.15});
  io.observe(el);
  const t=setTimeout(()=>setReveal(true),3500);
  return()=>{io.disconnect();clearTimeout(t)}
 },[]);
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setPaused(media.matches);change();media.addEventListener('change',change);const observer=new IntersectionObserver(([entry])=>{setVisible(entry.isIntersecting);if(entry.isIntersecting)setLoaded(true)},{threshold:.2,rootMargin:'0px 0px -8% 0px'});if(section.current)observer.observe(video.current||section.current);return()=>{observer.disconnect();media.removeEventListener('change',change)}},[]);
 // Each visit to the section replays the film once from the start.
 useEffect(()=>{if(!visible)return;setEnded(false);if(video.current)video.current.currentTime=0},[visible]);
 useEffect(()=>{const el=video.current;if(!el)return;if(visible&&loaded&&!paused&&!ended)el.play().catch(e=>{if(e.name==="NotAllowedError")setPaused(true)});else el.pause()},[visible,loaded,paused,ended]);
 useEffect(()=>{
  const el=section.current;if(!el)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const animations:Animation[]=[];
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{
   if(!entry.isIntersecting)return;observer.unobserve(entry.target);
   if(media.matches)return;
   const target=entry.target as HTMLElement;
   const index=Number(target.dataset.textOrder||0);
   animations.push(target.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:750,delay:index*95,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'}));
  })},{threshold:.2});
  el.querySelectorAll<HTMLElement>('.door-studio-top>span,.door-studio-title h2,.door-studio-title h3,.door-studio-title p,.door-studio-title a,.door-studio-index>*').forEach((node,i)=>{node.dataset.textOrder=String(i%4);observer.observe(node)});
  const stop=()=>{if(media.matches)animations.forEach(a=>a.cancel())};media.addEventListener('change',stop);
  return()=>{observer.disconnect();animations.forEach(a=>a.cancel());media.removeEventListener('change',stop)};
 },[]);
 // Gently auto-scroll the story (down then up) while the section is in view; pause on hover, stop on manual scroll.
 useEffect(()=>{
  const el=cols.current,sec=section.current;if(!el||!sec)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let raf=0,dir=1,paused=false,stopped=false,hold=0,last=performance.now();
  const halt=()=>{stopped=true};const enter=()=>{paused=true};const leave=()=>{paused=false};
  el.addEventListener('wheel',halt,{passive:true});el.addEventListener('touchstart',halt,{passive:true});
  el.addEventListener('pointerenter',enter);el.addEventListener('pointerleave',leave);
  const inView=()=>{const r=sec.getBoundingClientRect();return r.top<innerHeight*.55&&r.bottom>innerHeight*.45};
  const tick=(now:number)=>{
   const dt=Math.min((now-last)/1000,.05);last=now;const max=el.scrollHeight-el.clientHeight;
   if(!stopped&&!paused&&max>6&&now>=hold&&inView()){
    el.scrollTop+=dir*26*dt;
    if(el.scrollTop>=max-.5){el.scrollTop=max;dir=-1;hold=now+1700}
    else if(el.scrollTop<=.5){el.scrollTop=0;dir=1;hold=now+1700}
   }
   raf=requestAnimationFrame(tick);
  };
  raf=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(raf);el.removeEventListener('wheel',halt);el.removeEventListener('touchstart',halt);el.removeEventListener('pointerenter',enter);el.removeEventListener('pointerleave',leave)};
 },[]);
 return <section id="story" ref={section} className={`door-studio story-v2 ${reveal?'story-in':''}`} aria-labelledby="door-heading">
  <img className="story-mapbg" src="/story-map.svg" alt="" aria-hidden="true"/>
  <div className="story-mid"><div className="story-prose"><div className="door-studio-top"><span><i/> AJEYA / SYSTEM ALUMINIUM</span><span>01 / OUR STORY</span></div><p className="story-lead">Two Generations. One Vision. A Legacy Since 1982.</p><div className="story-cols" ref={cols}><p>Our journey began in <span className="yr">1982</span>, when Mr. Santosh Khetan established a small manufacturing unit in Jharkhand with a vision to build a business rooted in quality, trust, and industrial excellence.</p><p>Starting with magnetite for coal washeries and silica ramming mass for induction furnaces, we steadily expanded our manufacturing capabilities. In <span className="yr">2015</span>, we ventured into stainless steel pipes, followed by drawer channels in <span className="yr">2020</span>, and system aluminium doors and windows under Khetan Ajeya in <span className="yr">2024</span>.</p><p>Today, the second generation carries forward this legacy, combining over four decades of manufacturing experience with modern technology, innovation, and a commitment to excellence.</p><p>Proudly rooted in Jharkhand, at the heart of Eastern India’s industrial belt, we believe in building more than products. While many people leave our state in search of opportunities, we are committed to creating employment, developing skills, and contributing to the growth of our own region.</p><p>At Khetan Ajeya, we bring this manufacturing heritage into modern architecture, creating precision-engineered aluminium systems that combine strength, elegance, and lasting performance.</p><p>From a small manufacturing unit in 1982 to a vision for modern architecture today, our purpose remains unchanged: to manufacture with integrity, innovate with purpose, and grow with our people.</p></div><p className="story-sign">KHETAN AJEYA — Rooted in Heritage. Engineered for Tomorrow.</p><a href="/about">Read more <ArrowUpRight size={20}/></a></div><div className="story-head"><h2 id="door-heading">Our story.<br/><em>Our purpose.</em></h2><div className="door-studio-film"><video ref={video} src={loaded?'/our-story-film.mp4':undefined} muted loop playsInline preload="none" onEnded={()=>setEnded(true)} aria-label="Khetan Ajeya aluminium systems in motion"/><div className="door-studio-filmbar"><span>KHETAN AJEYA / SYSTEM ALUMINIUM</span>{!ended&&<button aria-label={paused?'Play door video':'Pause door video'} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={17}/>:<Pause size={17}/>}<span>{paused?'Play':'Pause'}</span></button>}</div></div><div className="door-studio-index"><span>EXPLORE WHAT WE MAKE</span><a href="/catalogue#sliding-27"><small>01</small><span>Sliding systems</span><ArrowUpRight size={24}/></a><a href="/catalogue#casement-50-door"><small>02</small><span>Casement systems</span><ArrowUpRight size={24}/></a></div></div></div>
 </section>
}
