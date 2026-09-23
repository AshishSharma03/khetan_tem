'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
export default function HomeScrollReset(){const pathname=usePathname();useEffect(()=>{if(pathname!=='/')return;let first=0,second=0;const reset=()=>{if(location.pathname!=='/'||(location.hash&&location.hash!=='#home'))return;cancelAnimationFrame(first);cancelAnimationFrame(second);first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:'instant'}))})};reset();window.addEventListener('pageshow',reset);window.addEventListener('popstate',reset);return()=>{cancelAnimationFrame(first);cancelAnimationFrame(second);window.removeEventListener('pageshow',reset);window.removeEventListener('popstate',reset)}},[pathname]);return null}
