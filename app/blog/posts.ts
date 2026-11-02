import {entries} from '../../lib/cms';
export type {Entry as Post} from '../../lib/cms';
export async function getPosts(){return (await entries()).filter(p=>p.kind==='blog');}
