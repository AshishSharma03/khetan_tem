'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,Pause,Play} from 'lucide-react';
const films=['door-in-motion','window-detail'];
export default function ProductFilms(){
 const section=useRef<HTMLElement>(null),video=useRef<HTMLVideoElement>(null);
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false),[visible,setVisible]=useState(false),[loaded,setLoaded]=useState(false);
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>setPaused(media.matches);sync();media.addEventListener('change',sync);const observer=new IntersectionObserver(([entry])=>{setVisible(entry.isIntersecting);if(entry.isIntersecting)setLoaded(true)},{threshold:.1});if(section.current)observer.observe(section.current);return()=>{observer.disconnect();media.removeEventListener('change',sync)}},[]);
 useEffect(()=>{const el=video.current;if(!el)return;if(visible&&!paused&&loaded)el.play().catch(()=>setPaused(true));else el.pause()},[visible,paused,active,loaded]);
 useEffect(()=>{
  const el=section.current;if(!el)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,current=0,target=0;
  const tick=()=>{current=media.matches?target:current+(target-current)*.12;if(Math.abs(target-current)<.001)current=target;el.style.setProperty('--entry',String(current));frame=current!==target?requestAnimationFrame(tick):0;};
  const update=()=>{const r=el.getBoundingClientRect();target=media.matches?1:Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight*.85)));if(!frame)frame=requestAnimationFrame(tick);};
  update();addEventListener('scroll',update,{passive:true});addEventListener('resize',update);media.addEventListener('change',update);
  return()=>{cancelAnimationFrame(frame);removeEventListener('scroll',update);removeEventListener('resize',update);media.removeEventListener('change',update)};
 },[]);
 return <section id="living-motion" ref={section} className="motion-background" data-film={active} aria-labelledby="motion-title"><video ref={video} src={loaded?`/videos/${films[active]}.mp4`:undefined} poster={`/videos/${films[active]}.jpg`} muted playsInline preload="none" aria-hidden="true" onEnded={()=>setActive(i=>(i+1)%films.length)}/><div className="door-focus" aria-hidden="true"><span/><b>LIGHT. MOVEMENT. CONNECTION.</b></div><div className="motion-whitewash" aria-hidden="true"/><div className="motion-copy"><div className="eyebrow"><span/> THE AJEYA WAY OF LIVING</div><h2 id="motion-title">More than a frame.<br/><em>A feeling of home.</em></h2><p>Welcome the light. Open up your space.<br/>Discover aluminium window and door systems designed around the way you live.</p><a className="button teal" href="/catalogue">Explore our systems <ArrowUpRight size={18}/></a><div className="motion-signature"><span>SLIM PROFILES</span><i/><span>WIDER POSSIBILITIES</span></div></div><div className="motion-bottom"><span>0{active+1} / DETAILS IN MOTION</span><button aria-label={paused?'Play background video':'Pause background video'} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={14}/>:<Pause size={14}/>} {paused?'Play film':'Pause film'}</button></div></section>
}
