'use client';
import { createElement, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Pause, Play, RotateCcw } from 'lucide-react';

export default function CoastalHero() {
  const section = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [brand, setBrand] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPaused(reduced);
    import('./coastal-viewer').then(() => { if (!cancelled) setMounted(true); }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const ready = () => setLoaded(true);
    const error = () => setFailed(true);
    el.addEventListener('coastal-ready', ready);
    el.addEventListener('coastal-error', error);
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, el.offsetHeight - window.innerHeight)));
      document.body.classList.toggle('past-coastal-hero', rect.bottom <= 90);
      el.style.setProperty('--journey', String(progress));
      setBrand(progress >= .22);
      el.style.setProperty('--intro-opacity', String(1 - Math.max(0, Math.min(1, (progress - .4) / .16))));
      el.style.setProperty('--detail-opacity', String(Math.max(0, Math.min(1, (progress - .76) / .14))));
      el.dataset.phase = progress > .78 ? 'detail' : 'coast';
      const viewer = el.querySelector('coastal-home-viewer') as HTMLElement & { progress?: number } | null;
      if (viewer) viewer.progress = progress;
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue); update();
    return () => { cancelAnimationFrame(frame); document.body.classList.remove('past-coastal-hero'); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); el.removeEventListener('coastal-ready', ready); el.removeEventListener('coastal-error', error); };
  }, [mounted]);
  return <section ref={section} className={`coastal-journey ${loaded ? 'scene-ready' : ''} ${failed ? 'scene-failed' : ''}`} aria-label="From coastal living to aluminium detail">
    <div className="coastal-hero">
      <div className="coastal-sky" />
      <div className="coastal-intro"><span><i /> ENGINEERED ALUMINIUM.<br />EXTRAORDINARY POSSIBILITIES.</span><span>THE ARCHITECTURE SERIES<br />BY KHETAN GROUP</span></div>
      <h1 className={`coastal-wordmark ${brand ? 'brand-revealed' : ''}`} aria-label="KHETAN AJEYA — a better frame of living"><span className="word-khetan" aria-hidden="true">KHETAN</span><span className="word-ajeya" aria-hidden="true">AJEYA</span></h1>

      <div className="coastal-live" aria-label="Animated sunny coastal home">{mounted && createElement('coastal-home-viewer', { src:'/models/coastal-home-baked.glb', paused: paused ? '' : undefined, brand: brand ? 'ajeya' : 'khetan' })}</div>
      <div className="coastal-vignette" />
      <div className="coastal-caption"><span>01 / COASTAL LIVING</span><h2>A better frame.<br /><em>A wider world.</em></h2></div>
      <a className="coastal-project" href="#systems"><span className="project-dot"/><div><small>OPEN UP TO MORE</small><strong>Life, beautifully framed.</strong><p>Aluminium windows & doors<br />designed around your world.</p></div><ArrowUpRight size={24}/></a>
      <div className="aluminium-story"><span className="detail-kicker">02 / THE FINER DETAIL</span><h2>Quiet precision.<br/><em>Lasting character.</em></h2><p>Get closer to the aluminium profiles<br/>that frame your everyday.</p><a href="#systems">Discover our systems <ArrowUpRight size={19}/></a><div className="detail-material"><span/><div>ALUMINIUM<br/><small>6063 T6 · Strength in every detail</small></div></div></div>
      <div className="coastal-bottom"><a href="#aluminium-end" className="coastal-scroll" onClick={e=>{e.preventDefault();const el=section.current;if(el){const progress=Number(el.style.getPropertyValue('--journey'));if(progress>.78){document.getElementById('systems')?.scrollIntoView({behavior:paused?'instant':'smooth'});}else window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+(el.offsetHeight-window.innerHeight)*.85,behavior:paused?'instant':'smooth'});}}}><span><ArrowDown size={17}/></span><span className="scroll-coast">SCROLL INTO THE DETAIL</span><span className="scroll-detail">CONTINUE TO THE COLLECTION</span></a><div className="journey-indicator"><span>01</span><div><i/></div><span>02</span></div><button className="ambient-toggle" aria-label={paused ? 'Play ambient motion' : 'Pause ambient motion'} aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused ? <Play size={13}/> : <Pause size={13}/>}<span>{paused ? 'MOTION PAUSED' : 'A COASTAL BREEZE'}</span></button></div>
      {!loaded && !failed && <span className="coastal-loading" role="status">Preparing the view…</span>}
      {failed && <span className="coastal-loading" role="status">Coastal preview · 3D unavailable on this device</span>}
      {loaded && <button className="replay-intro" aria-label="Replay KHETAN to AJEYA animation" onClick={()=>{window.scrollTo({top:0,behavior:'smooth'});}}><RotateCcw size={13}/> Replay intro</button>}
    </div><div id="aluminium-end" className="journey-end"/>
  </section>;
}
