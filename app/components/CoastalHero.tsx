'use client';
import HoverVideoLayer from './HoverVideoLayer';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, RotateCcw, Pause, Play } from 'lucide-react';

export default function CoastalHero() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const logoVideo=useRef<HTMLVideoElement>(null);
  const [hidden,setHidden]=useState(false);
  const [replay,setReplay]=useState(0);
  useEffect(()=>{
    const el=logoVideo.current;if(!el)return;
    setHidden(false);el.currentTime=0;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setHidden(true);return;}
    el.play().catch(()=>{});
  },[replay]);
  useEffect(()=>{const el=logoVideo.current;if(!el||hidden)return;if(paused)el.pause();else if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)el.play().catch(()=>{});},[paused,hidden]);
  useEffect(() => {
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, el.offsetHeight)));
      document.body.classList.toggle('past-coastal-hero', rect.bottom <= 90);
      document.body.style.setProperty('--logo-scale',String(1 + .38*(1-Math.min(1,window.scrollY/220))));
      el.style.setProperty('--journey', String(progress));
      el.style.setProperty('--hero-handoff',String(Math.max(0,Math.min(1,(progress-.78)/.22))));

    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue); update();
    return () => { cancelAnimationFrame(frame); document.body.classList.remove('past-coastal-hero'); document.body.style.removeProperty('--logo-scale'); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, []);
  useEffect(()=>{const el=video.current;if(!el)return;if(paused)el.pause();else el.play().catch(()=>setPaused(true));},[paused]);
  return <section id="home" ref={section} className="coastal-journey lightweight-hero automatic-hero" aria-label="From coastal living to aluminium detail">
    <div className="coastal-hero">
      <div className="coastal-sky" />
      <div className="coastal-intro"><span><i /> ENGINEERED ALUMINIUM.<br />EXTRAORDINARY POSSIBILITIES.</span><span>THE ARCHITECTURE SERIES<br />BY KHETAN GROUP</span></div>
      <h1 className="hero-accessible-title">KHETAN AJEYA ? A better frame of living</h1>
      <div className={`hero-logo-film ${hidden?'is-finished':''}`} aria-hidden="true"><video ref={logoVideo} src="/LogoAnimation.mp4" muted playsInline preload="auto" onEnded={()=>setHidden(true)}/></div>

      <div className="coastal-image"><video ref={video} src="/Cover_video%20.mp4" muted loop playsInline preload="auto" aria-label="Khetan Ajeya cover video" /></div>
      <HoverVideoLayer paused={paused}/><div className="hero-top-fade" aria-hidden="true"/><div className="coastal-vignette" /><div className="hero-handoff" aria-hidden="true"/>

      <div className="coastal-caption"><span>01 / COASTAL LIVING</span><h2>A better frame.<br /><em>A wider world.</em></h2></div>
      <a className="coastal-project" href="#systems"><span className="project-dot"/><div><small>OPEN UP TO MORE</small><strong>Life, beautifully framed.</strong><p>Aluminium windows & doors<br />designed around your world.</p></div><ArrowUpRight size={24}/></a>
      <div className="aluminium-story"><span className="detail-kicker">02 / THE FINER DETAIL</span><h2>Quiet precision.<br/><em>Lasting character.</em></h2><p>Get closer to the aluminium profiles<br/>that frame your everyday.</p><a href="#systems">Discover our systems <ArrowUpRight size={19}/></a><div className="detail-material"><span/><div>ALUMINIUM<br/><small>6063 T6 · Strength in every detail</small></div></div></div>
      
      <div className="coastal-bottom"><button className="hero-next-section" aria-label="Scroll down to next section" onClick={()=>{const next=section.current?.nextElementSibling;if(next){const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;window.scrollTo({top:window.scrollY+next.getBoundingClientRect().top-90,behavior:reduced?'instant':'smooth'});}}}><span><ArrowDown size={22}/></span><small>SCROLL DOWN</small></button><button className="ambient-toggle" aria-label={paused?"Play hero video":"Pause hero video"} onClick={()=>setPaused(!paused)}>{paused?<Play size={13}/>:<Pause size={13}/>}<span>{paused?"PLAY VIDEO":"PAUSE VIDEO"}</span></button></div>
      <button className="replay-intro" aria-label="Replay logo animation" onClick={()=>setReplay(v=>v+1)}><RotateCcw size={13}/> Replay intro</button>
      <a className="hero-qr" href="/customer-registration" aria-label="Open the customer registration form"><img src="/api/qr" alt="" width={96} height={96}/><span>Scan to register</span></a>
    </div><div id="aluminium-end" className="journey-end"/>
  </section>;
}
