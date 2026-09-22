import InnerHeader from '../components/InnerHeader';
import {entries} from '../../lib/cms';
import '../inner-pages.css';
import '../blog/blog.css';
export const dynamic='force-dynamic';
export const metadata={title:'Gallery ? Khetan Ajeya',description:'A visual journal of our company, projects and aluminium systems.'};
export default function Gallery(){const photos=entries(true).filter(p=>p.kind==='gallery');return <><InnerHeader/><main className="journal"><div className="journal-heading"><span className="editorial-kicker">THE AJEYA GALLERY</span><h1>Our world.<br/><em>In the frame.</em></h1><p>Company moments, product details and project perspectives.</p></div>{photos.length?<div className="journal-grid">{photos.map(p=><article className="journal-card" key={p.id}><a href={p.image} target="_blank" rel="noreferrer" aria-label={`View full image: ${p.title}`}><div className="journal-cover"><img src={p.image} alt={p.title} loading="lazy"/><span>{p.category}</span></div></a><div className="journal-card-copy"><time dateTime={p.date}>{p.date}</time><h2>{p.title}</h2><p>{p.excerpt}</p>{p.body.split(/\n\n+/).map((text,i)=><p key={i}>{text}</p>)}</div></article>)}</div>:<div className="journal-cta"><h2>New perspectives are on their way.</h2><a href="/catalogue">Explore our systems</a></div>}</main></>}
