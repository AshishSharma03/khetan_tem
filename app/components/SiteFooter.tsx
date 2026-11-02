'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {PhoneLinks, SocialLinks} from './ContactLinks';
export default function SiteFooter(){
 const pathname=usePathname();
 if(pathname.startsWith('/effred_test_kit')||pathname.startsWith('/Admin')||pathname==='/qr') return null;
 return <footer className="site-footer"><div className="footer-top"><div><Link className="brand" href="/#home" aria-label="Khetan Ajeya home"><img className="original-logo" src="/brand/ajeya-current-logo.png" alt="Khetan Ajeya" width={1924} height={1832}/></Link><p>Redefining System Aluminium.<br/>Thoughtful frames for everyday living.</p><SocialLinks/></div><div><span>EXPLORE AJEYA</span><Link href="/about">About Us</Link><Link href="/catalogue">Our systems & catalogue</Link><Link href="/blog">Blog</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Let’s talk ↗</Link></div><div><span>MANUFACTURING UNIT</span><b>Khetan Ajinkya</b><p>Plot No. M-20(p), 6th Phase<br/>Adityapur Industrial Area, Gamharia<br/>Jamshedpur, Jharkhand</p><PhoneLinks/></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Khetan Ajeya. All rights reserved.</span><nav aria-label="Legal"><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-and-conditions">Terms & Conditions</Link></nav><a href="#" aria-label="Back to top">Back to top ↑</a></div></footer>
}
