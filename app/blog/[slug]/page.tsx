import {pageMetadata,siteUrl,jsonLd} from '../../../lib/seo';
export const dynamic='force-dynamic';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import InnerHeader from '../../components/InnerHeader';
import {getPosts} from '../posts';
import '../../inner-pages.css';
import '../blog.css';

export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=(await getPosts()).find(p=>p.slug===slug);if(!p)return {title:'Story not found',robots:{index:false}};const meta=pageMetadata(`${p.title} | AJEYA Blog`,p.excerpt,`/blog/${p.slug}`,p.image);return {...meta,openGraph:{...meta.openGraph,type:'article',publishedTime:p.date,authors:['Khetan Ajeya']}};}

export default async function Article({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=(await getPosts()).find(p=>p.slug===slug);if(!p)notFound();return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@type':'BlogPosting',headline:p.title,description:p.excerpt,image:[siteUrl+p.image],datePublished:p.date,mainEntityOfPage:siteUrl+'/blog/'+p.slug,author:{'@type':'Organization',name:'Khetan Ajeya',url:siteUrl},publisher:{'@id':siteUrl+'/#organization'}})}}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:siteUrl},{'@type':'ListItem',position:2,name:'Blog',item:siteUrl+'/blog'},{'@type':'ListItem',position:3,name:p.title,item:siteUrl+'/blog/'+p.slug}]})}}/><InnerHeader/><main className="journal-article"><Link href="/blog" className="journal-back">All stories</Link><span className="editorial-kicker">{p.category}</span><h1>{p.title}</h1><p className="article-deck">{p.excerpt}</p><div className="article-byline">Khetan Ajeya <span aria-hidden="true">/</span><time dateTime={p.date}>{p.date}</time></div><img className="article-cover" src={p.image} alt={p.title} width={1600} height={900}/><div className="article-body">{p.body.split(/\n\n+/).map((para,i)=><p key={i}>{para}</p>)}</div><div className="journal-cta"><h2>Find your perfect frame.</h2><Link href="/catalogue">Explore the collection</Link></div></main></>}
