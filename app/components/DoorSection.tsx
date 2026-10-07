'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,Pause,Play} from 'lucide-react';

export default function DoorSection(){
 const section=useRef<HTMLElement>(null),video=useRef<HTMLVideoElement>(null);
 const [paused,setPaused]=useState(false),[visible,setVisible]=useState(false),[loaded,setLoaded]=useState(false),[ended,setEnded]=useState(false);
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setPaused(media.matches);change();media.addEventListener('change',change);const observer=new IntersectionObserver(([entry])=>{setVisible(entry.intersectionRatio>=.5);if(entry.isIntersecting)setLoaded(true)},{threshold:[0,.5]});if(section.current)observer.observe(video.current||section.current);return()=>{observer.disconnect();media.removeEventListener('change',change)}},[]);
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
 return <section id="story" ref={section} className="door-studio" aria-labelledby="door-heading">
  <div className="door-studio-top"><span><i/> AJEYA / SYSTEM ALUMINIUM</span><span>01 / OUR STORY</span></div>
  <div className="door-studio-title"><h2 id="door-heading">Our story.<br/><em>Our purpose.</em></h2><div><div className="door-story-grid"><div className="door-story-block"><h3>Our story</h3><p>AJEYA is a new chapter for Khetan Group, dedicated to aluminium window and door systems. It draws on a manufacturing background that includes Khetan Udyog, established in 1982, and the group’s commitment to Quality First.</p></div><div className="door-story-block"><h3>Our goal</h3><p>Our goal is to bring that manufacturing discipline to the spaces people live and work in, with aluminium systems that balance clean design, practical operation and a choice of finishes.</p></div></div><a href="/about">Read more <ArrowUpRight size={20}/></a></div></div>
  <div className="door-studio-film"><video ref={video} src={loaded?'/Second%20Section%20door.mp4':undefined} poster="/videos/door-section-poster.jpg" muted playsInline preload="none" onEnded={()=>setEnded(true)} aria-label="Close-up of a glazed door and its handle"/><div className="door-studio-filmbar"><span>KHETAN AJEYA / SYSTEM ALUMINIUM</span>{!ended&&<button aria-label={paused?'Play door video':'Pause door video'} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={17}/>:<Pause size={17}/>}<span>{paused?'Play':'Pause'}</span></button>}</div></div>
  <div className="door-studio-index"><span>EXPLORE WHAT WE MAKE</span><a href="/catalogue#sliding-27"><small>01</small><span>Sliding systems</span><ArrowUpRight size={24}/></a><a href="/catalogue#casement-50-door"><small>02</small><span>Casement systems</span><ArrowUpRight size={24}/></a></div>
 </section>
}
