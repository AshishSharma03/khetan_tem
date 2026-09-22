import {entries} from '../../lib/cms';
export type {Entry as Post} from '../../lib/cms';
export function getPosts(){return entries(true).filter(p=>p.kind==='blog');}
