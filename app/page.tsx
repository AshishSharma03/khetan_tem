import Home from './HomeClient';
import {getPosts} from './blog/posts';
import {publicConfig} from '../lib/cms';
import {pageMetadata,siteUrl,jsonLd} from '../lib/seo';
export const dynamic='force-dynamic';
export const metadata=pageMetadata('Aluminium Windows & Doors in Jamshedpur | Khetan Ajeya','Discover AJEYA aluminium sliding and casement windows and doors from Khetan Group. Explore 20mm, 27mm, 40mm and 50mm systems and finishes.','/');
export default async function Page(){const [posts,cfg]=await Promise.all([getPosts(),publicConfig()]);return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@type':'WebSite',name:'Khetan Ajeya',url:siteUrl})}}/><Home latestPosts={posts.slice(0,3).map(({slug,title,excerpt,image,date})=>({slug,title,excerpt,image,date}))} showQr={cfg.qrEnabled}/></>}
