'use client';

import { createElement, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Box, X, RotateCcw } from 'lucide-react';

export default function CoastalHero() {
  const [exploring, setExploring] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exploring) return;
    let cancelled = false;
    import('./coastal-viewer').then(() => { if (!cancelled) setReady(true); }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [exploring]);

  return <section className={`coastal-hero ${exploring ? 'is-exploring' : ''}`} aria-label="Ajeya coastal architecture">
    <div className="coastal-sky" />
    <div className="coastal-intro"><span><i /> ENGINEERED ALUMINIUM.<br />&nbsp;&nbsp;&nbsp; EXTRAORDINARY POSSIBILITIES.</span><span>THE ARCHITECTURE SERIES<br />BY KHETAN GROUP</span></div>
    <h1 className="coastal-wordmark" aria-label="Ajeya — a better frame of living">ajeya</h1>
    <div className="coastal-landscape"><img src="/images/coastal-home.jpg" alt="Coastal timber home with expansive black aluminium glazing, surrounded by palms and the ocean" fetchPriority="high" /></div>
    <div className="coastal-vignette" />
    <div className="coastal-caption"><span>01 / COASTAL LIVING</span><h2>A better frame.<br /><em>A wider world.</em></h2></div>
    <a className="coastal-project" href="#systems"><span className="project-dot"/><div><small>OPEN UP TO MORE</small><strong>Life, beautifully framed.</strong><p>Explore aluminium windows & doors<br />designed around your world.</p></div><ArrowUpRight size={24}/></a>
    <div className="coastal-bottom"><a href="#story" className="coastal-scroll"><span><ArrowDown size={17}/></span>SCROLL TO DISCOVER</a><button className="explore-model" onClick={() => {setExploring(true);setFailed(false);}}><Box size={17}/> Explore the home in 3D <ArrowUpRight size={17}/></button><span className="coastal-edition">DESIGNED TO CONNECT.<br/>CRAFTED TO LAST.</span></div>
    {exploring && <div className="coastal-interactive" ref={host}><div className="interactive-heading"><span>THE AJEYA EXPERIENCE <small>Explore the architecture. Get closer to the detail.</small></span><button onClick={() => setExploring(false)} aria-label="Close 3D view"><X size={20}/> Back to coast</button></div>{failed ? <div className="model-fallback"><p>The interactive view couldn’t load. You can still explore our complete collection.</p><button onClick={()=>{setExploring(false);setFailed(false);}}><RotateCcw size={16}/> Return to the coast</button></div> : ready ? createElement('coastal-home-viewer', { src:'/models/coastal-home.glb' }) : <p className="model-loading" role="status">Preparing your coastal home…</p>}</div>}
  </section>;
}
