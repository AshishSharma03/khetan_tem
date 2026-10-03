'use client';
import {useEffect,useRef} from 'react';

export default function HoverVideoLayer({paused}:{paused:boolean}){
 const layer=useRef<HTMLDivElement>(null);
 const video=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
  const el=layer.current,film=video.current;
  const hero=el?.parentElement;
  if(!el||!film||!hero)return;
  const base=hero.querySelector<HTMLVideoElement>('.coastal-image video');
  if(!base)return;
  const sync=()=>{
   if(!film.readyState)return;
   if(Math.abs(film.currentTime-base.currentTime)>.08)film.currentTime=base.currentTime;
   film.playbackRate=base.playbackRate;
   if(paused||base.paused||el.dataset.active!=='true')film.pause();
   else if(film.paused)film.play().catch(()=>{});
  };
  const media=matchMedia('(hover: hover) and (pointer: fine)');
  let frame=0,x=0,y=0;
  const hide=()=>{el.dataset.active='false';film.pause()};
  const paint=()=>{frame=0;el.style.setProperty('--reveal-x',`${x}px`);el.style.setProperty('--reveal-y',`${y}px`)};
  const move=(event:PointerEvent)=>{
   if(!media.matches||event.pointerType==='touch')return;
   const rect=hero.getBoundingClientRect();x=event.clientX-rect.left;y=event.clientY-rect.top;
   if(!frame)frame=requestAnimationFrame(paint);
   const entering=el.dataset.active!=='true';
   el.dataset.active='true';
   if(!film.getAttribute('src'))film.src='/videos/hover_layer_video.mp4';
   if(entering)sync();
  };
  const visibility=()=>{if(document.hidden)hide()};
  const events=['play','pause','seeking','seeked','ratechange','timeupdate'] as const;
  events.forEach(event=>base.addEventListener(event,sync));
  film.addEventListener('loadedmetadata',sync);
  film.addEventListener('canplay',sync);
  hero.addEventListener('pointermove',move);
  hero.addEventListener('pointerleave',hide);
  window.addEventListener('scroll',hide,{passive:true});
  window.addEventListener('blur',hide);
  document.addEventListener('visibilitychange',visibility);
  media.addEventListener('change',hide);
  return()=>{events.forEach(event=>base.removeEventListener(event,sync));film.removeEventListener('loadedmetadata',sync);film.removeEventListener('canplay',sync);cancelAnimationFrame(frame);hide();hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',hide);window.removeEventListener('scroll',hide);window.removeEventListener('blur',hide);document.removeEventListener('visibilitychange',visibility);media.removeEventListener('change',hide)};
 },[paused]);
 return <div ref={layer} className="hero-hover-video" aria-hidden="true"><video ref={video} muted loop playsInline preload="none"/></div>;
}
