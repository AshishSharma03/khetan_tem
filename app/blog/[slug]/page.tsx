export const dynamic='force-dynamic';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import InnerHeader from '../../components/InnerHeader';
import {getPosts} from '../posts';
import '../../inner-pages.css';
import '../blog.css';

export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=getPosts().find(p=>p.slug===slug);return {title:p?`${p.title} ? AJEYA Journal`:'Story not found',description:p?.excerpt};}
export default async function Article({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=getPosts().find(p=>p.slug===slug);if(!p)notFound();return <><InnerHeader/><main className="journal-article"><Link href="/blog" className="journal-back">? All stories</Link><span className="editorial-kicker">{p.category}</span><h1>{p.title}</h1><p className="article-deck">{p.excerpt}</p><div className="article-byline">Khetan Ajeya <span>?</span><time dateTime={p.date}>{p.date}</time></div><img className="article-cover" src={p.image} alt="Coastal architecture with aluminium window and door systems"/><div className="article-body">{p.body.split(/\n\n+/).map((para,i)=><p key={i}>{para}</p>)}</div><div className="journal-cta"><h2>Find your perfect frame.</h2><Link href="/catalogue">Explore the collection ?</Link></div></main></>}
