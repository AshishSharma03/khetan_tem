'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';

// Deters casual saving of site imagery and video: no right-click menu, dragging or download controls.
export default function MediaGuard(){const pathname=usePathname();useEffect(()=>{if(pathname.startsWith('/effred_test_kit'))return;const media=(t:EventTarget|null)=>t instanceof Element&&!!t.closest('img,video,picture,svg image');const block=(e:Event)=>{if(media(e.target))e.preventDefault()};const lockVideos=()=>document.querySelectorAll('video').forEach(v=>{v.setAttribute('controlsList','nodownload noremoteplayback');v.disablePictureInPicture=true});lockVideos();const observer=new MutationObserver(lockVideos);observer.observe(document.body,{childList:true,subtree:true});document.addEventListener('contextmenu',block);document.addEventListener('dragstart',block);return()=>{observer.disconnect();document.removeEventListener('contextmenu',block);document.removeEventListener('dragstart',block)}},[pathname]);return null}
