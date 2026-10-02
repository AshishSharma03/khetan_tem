'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw, Pause, Play } from 'lucide-react';

export default function CoastalHero() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [brand, setBrand] = useState(false);
  const [hidden,setHidden]=useState(false);
  const [replay,setReplay]=useState(0);
  useEffect(()=>{
    setBrand(false);setHidden(false);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced){setBrand(true);return;}
    const reveal=setTimeout(()=>setBrand(true),2500);
    const hide=setTimeout(()=>setHidden(true),5800);
    return()=>{clearTimeout(reveal);clearTimeout(hide)};
  },[replay]);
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
      <h1 className={`coastal-wordmark ${brand ? 'brand-revealed' : ''} ${hidden ? 'brand-finished' : ''}`} aria-label="KHETAN AJEYA — a better frame of living"><span className="word-khetan" aria-hidden="true">KHETAN</span><span className="word-ajeya" aria-hidden="true">AJEYA</span></h1>

      <div className="coastal-image"><video ref={video} src="/Cover_video%20.mp4" muted loop playsInline preload="auto" aria-label="Khetan Ajeya cover video" /></div>
      <div className="coastal-vignette" /><div className="hero-handoff" aria-hidden="true"/>

      <div className="coastal-caption"><span>01 / COASTAL LIVING</span><h2>A better frame.<br /><em>A wider world.</em></h2></div>
      <a className="coastal-project" href="#systems"><span className="project-dot"/><div><small>OPEN UP TO MORE</small><strong>Life, beautifully framed.</strong><p>Aluminium windows & doors<br />designed around your world.</p></div><ArrowUpRight size={24}/></a>
      <div className="aluminium-story"><span className="detail-kicker">02 / THE FINER DETAIL</span><h2>Quiet precision.<br/><em>Lasting character.</em></h2><p>Get closer to the aluminium profiles<br/>that frame your everyday.</p><a href="#systems">Discover our systems <ArrowUpRight size={19}/></a><div className="detail-material"><span/><div>ALUMINIUM<br/><small>6063 T6 · Strength in every detail</small></div></div></div>
      <div className="coastal-bottom"><button className="ambient-toggle" aria-label={paused?"Play hero video":"Pause hero video"} onClick={()=>setPaused(!paused)}>{paused?<Play size={13}/>:<Pause size={13}/>}<span>{paused?"PLAY VIDEO":"PAUSE VIDEO"}</span></button></div>
      <button className="replay-intro" aria-label="Replay KHETAN to AJEYA animation" onClick={()=>setReplay(v=>v+1)}><RotateCcw size={13}/> Replay intro</button>
    </div><div id="aluminium-end" className="journey-end"/>
  </section>;
}
