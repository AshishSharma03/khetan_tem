import EnquiryModal from './components/EnquiryModal';
import DiwaliModal from './components/DiwaliModal';
import MediaGuard from './components/MediaGuard';
import SiteFooter from './components/SiteFooter';
import HomeScrollReset from './components/HomeScrollReset';
import SectionMotion from './components/SectionMotion';
import PointerAccent from './components/PointerAccent';
import {siteUrl,jsonLd} from '../lib/seo';
import type { Metadata } from 'next';
import './globals.css';
import './coastal.css';
import './coastal-journey.css';
import './polish.css';
import './company.css';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'AJEYA — A better frame of living.',
  description: 'Discover Khetan Ajeya engineered aluminium windows and doors. Explore 20mm and 27mm sliding systems and 40mm and 50mm casement systems.',
  icons: {
    icon: [
      { url: '/ajeya-favicon-v2.ico', sizes: 'any', type: 'image/x-icon' },
      { url: '/ajeya-icon-v2.png', sizes: '256x256', type: 'image/png' },
    ],
    shortcut: '/ajeya-favicon-v2.ico',
    apple: { url: '/ajeya-apple-icon-v2.png', sizes: '180x180', type: 'image/png' },
  },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({'@context':'https://schema.org','@type':'Organization','@id':siteUrl+'/#organization',name:'Khetan Ajeya',url:siteUrl,logo:siteUrl+'/brand/ajeya-current-logo.png',email:'sales@khetangroup.net',telephone:['+919241807441','+919263532569'],address:{'@type':'PostalAddress',streetAddress:'Plot No. M-20(p), 6th Phase, Adityapur Industrial Area, Gamharia',addressLocality:'Jamshedpur',addressRegion:'Jharkhand',addressCountry:'IN'},sameAs:['https://www.instagram.com/khetan_ajeya/','https://www.facebook.com/share/1FDrDNjTPM/','https://www.linkedin.com/in/khetan-ajeya-881547424']})}}/>{children}<SiteFooter/><EnquiryModal/><DiwaliModal/><MediaGuard/><PointerAccent/><SectionMotion/><HomeScrollReset/></body></html>; }
