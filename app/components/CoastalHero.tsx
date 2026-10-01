'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, RotateCcw, Pause, Play } from 'lucide-react';

export default function CoastalHero() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [brand, setBrand] = useState(false);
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
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, el.offsetHeight - window.innerHeight)));
      document.body.classList.toggle('past-coastal-hero', rect.bottom <= 90);
      document.body.style.setProperty('--logo-scale',String(1 + .38*(1-Math.min(1,window.scrollY/220))));
      el.style.setProperty('--journey', String(progress));
      el.style.setProperty('--hero-handoff',String(Math.max(0,Math.min(1,(progress-.78)/.22))));
      setBrand(progress >= .22);
      el.style.setProperty('--profile-reveal',String(Math.max(0,Math.min(1,(progress-.52)/.14))));
      el.dataset.profileVisible=String(progress>.55);
      el.style.setProperty('--intro-opacity', String(1 - Math.max(0, Math.min(1, (progress - .4) / .16))));
      el.style.setProperty('--detail-opacity', String(Math.max(0, Math.min(1, (progress - .76) / .14))));
      el.dataset.phase = progress > .78 ? 'detail' : 'coast';
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue); update();
    return () => { cancelAnimationFrame(frame); document.body.classList.remove('past-coastal-hero'); document.body.style.removeProperty('--logo-scale'); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, []);
  useEffect(()=>{const el=video.current;if(!el)return;if(paused)el.pause();else el.play().catch(()=>setPaused(true));},[paused]);
  return <section id="home" ref={section} className="coastal-journey lightweight-hero" aria-label="From coastal living to aluminium detail">
    <div className="coastal-hero">
      <div className="coastal-sky" />
      <div className="coastal-intro"><span><i /> ENGINEERED ALUMINIUM.<br />EXTRAORDINARY POSSIBILITIES.</span><span>THE ARCHITECTURE SERIES<br />BY KHETAN GROUP</span></div>
      <h1 className={`coastal-wordmark ${brand ? 'brand-revealed' : ''}`} aria-label="KHETAN AJEYA — a better frame of living"><span className="word-khetan" aria-hidden="true">KHETAN</span><span className="word-ajeya" aria-hidden="true">AJEYA</span></h1>

      <div className="coastal-image"><video ref={video} src="/videos/ajeya-hero-1080p-preview.mp4" muted loop playsInline preload="auto" aria-label="Khetan Ajeya coastal home video" /></div>
      <div className="coastal-vignette" /><div className="hero-handoff" aria-hidden="true"/>
      <aside className="profile-callout" aria-label="System aluminium profile"><span className="profile-pointer" aria-hidden="true"><i/></span><span className="profile-label">THE DETAIL THAT DEFINES THE VIEW</span><h3>System aluminium profiles</h3><p>6063 T6 aluminium. Slim frames for windows and doors, with anodized, powder-coated or wood finishes.</p><a href="/catalogue">Explore the systems <ArrowUpRight size={15}/></a></aside>
      <div className="coastal-caption"><span>01 / COASTAL LIVING</span><h2>A better frame.<br /><em>A wider world.</em></h2></div>
      <a className="coastal-project" href="#systems"><span className="project-dot"/><div><small>OPEN UP TO MORE</small><strong>Life, beautifully framed.</strong><p>Aluminium windows & doors<br />designed around your world.</p></div><ArrowUpRight size={24}/></a>
      <div className="aluminium-story"><span className="detail-kicker">02 / THE FINER DETAIL</span><h2>Quiet precision.<br/><em>Lasting character.</em></h2><p>Get closer to the aluminium profiles<br/>that frame your everyday.</p><a href="#systems">Discover our systems <ArrowUpRight size={19}/></a><div className="detail-material"><span/><div>ALUMINIUM<br/><small>6063 T6 · Strength in every detail</small></div></div></div>
      <div className="coastal-bottom"><a href="#aluminium-end" className="coastal-scroll" onClick={e=>{e.preventDefault();const el=section.current;if(el){const progress=Number(el.style.getPropertyValue('--journey'));if(progress>.78){document.getElementById('living-motion')?.scrollIntoView({behavior:paused?'instant':'smooth'});}else window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+(el.offsetHeight-window.innerHeight)*.85,behavior:paused?'instant':'smooth'});}}}><span><ArrowDown size={17}/></span><span className="scroll-coast">SCROLL INTO THE DETAIL</span><span className="scroll-detail">EXPLORE THE DETAILS</span></a><div className="journey-indicator"><span>01</span><div><i/></div><span>02</span></div><button className="ambient-toggle" aria-label={paused?"Play hero video":"Pause hero video"} onClick={()=>setPaused(!paused)}>{paused?<Play size={13}/>:<Pause size={13}/>}<span>{paused?"PLAY VIDEO":"PAUSE VIDEO"}</span></button></div>
      <button className="replay-intro" aria-label="Replay KHETAN to AJEYA animation" onClick={()=>window.scrollTo({top:0,behavior:paused?'instant':'smooth'})}><RotateCcw size={13}/> Replay intro</button>
    </div><div id="aluminium-end" className="journey-end"/>
  </section>;
}
