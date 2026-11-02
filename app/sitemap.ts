import type {MetadataRoute} from 'next';
import {getPosts} from './blog/posts';
import {siteUrl} from '../lib/seo';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{return [...['/','/catalogue','/contact','/blog','/gallery','/about','/privacy-policy','/terms-and-conditions'].map(path=>({url:siteUrl+path})),...(await getPosts()).map(p=>({url:siteUrl+'/blog/'+p.slug,images:[siteUrl+p.image]}))];}
