'use client';
import {useState} from 'react';
import {products, type Category} from '../products';
const FILTERS: (Category | 'All')[] = ['All', 'Sliding', 'Casement', 'Sliding-Folding', 'Partition'];
export default function Collection(){
  const [filter, setFilter] = useState<Category | 'All'>('All');
  const list = products.filter(p => filter === 'All' || p.category === filter);
  return <section className="web-collection">
    <div className="catalogue-filters" role="group" aria-label="Filter catalogue">
      {FILTERS.map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f === 'All' ? 'All systems' : f}</button>)}
      <span>{list.length} SYSTEMS</span>
    </div>
    {list.map((p, i) => <article className="system-editorial" id={p.slug} key={p.slug}>
      <div className="system-visual"><img src={`/images/${p.image}`} alt={`${p.series} ${p.type} by Khetan Ajeya`} loading="lazy"/><span>{String(i + 1).padStart(2, '0')} / AJEYA</span></div>
      <div className="system-copy">
        <span className="editorial-kicker">{p.category.toUpperCase()} SYSTEM</span>
        <h2><strong>{p.series}</strong>{p.type}</h2>
        <p>{p.text}</p>
        <dl className="system-specs">{p.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <p className="system-tech-note">Detailed profiles and technical drawings are shared on request.</p>
        <a className="text-link" href="/contact">Request technical details — let’s talk ↗</a>
      </div>
    </article>)}
  </section>;
}
