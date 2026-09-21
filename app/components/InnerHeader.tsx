import Link from 'next/link';
export default function InnerHeader(){return <header className="inner-header"><Link href="/" aria-label="Ajeya home"><img src="/brand/ajeya-current-logo.png" alt="Khetan Ajeya"/></Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/catalogue">Catalogue</Link><Link href="/contact">Let’s talk ↗</Link></nav></header>}
