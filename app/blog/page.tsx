import {pageMetadata} from '../../lib/seo';
export const dynamic='force-dynamic';
import Link from 'next/link';
import InnerHeader from '../components/InnerHeader';
import {getPosts} from './posts';
import '../inner-pages.css';
import './blog.css';
export const metadata=pageMetadata('Blog | Khetan Ajeya','Company news, aluminium window and door insights, and product stories from Khetan Ajeya.','/blog');
export default async function Blog(){const posts=await getPosts();return <><InnerHeader/><main className="journal"><div className="journal-heading"><span className="editorial-kicker">THE AJEYA JOURNAL</span><h1>Ideas. Details.<br/><em>A new perspective.</em></h1><p>Stories from our company. A closer look at the systems<br/>and ideas that shape the spaces we live in.</p></div><div className="journal-grid">{posts.map(p=><Link className="journal-card" key={p.slug} href={`/blog/${p.slug}`}><div className="journal-cover"><img src={p.image} alt={p.title} loading="lazy" width={800} height={500}/><span>{p.category}</span></div><div className="journal-card-copy"><time dateTime={p.date}>{new Date(p.date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</time><h2>{p.title}</h2><p>{p.excerpt}</p><span className="journal-read">Read story <span aria-hidden="true">?</span></span></div></Link>)}</div><div className="journal-cta"><h2>Have a project in mind?</h2><Link href="/contact">Contact us</Link></div></main></>}
