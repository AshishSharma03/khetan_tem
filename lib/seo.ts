import type {Metadata} from 'next';
export const siteUrl=(process.env.NEXT_PUBLIC_SITE_URL||'https://www.khetanajeya.com').replace(/\/$/,'');
export const jsonLd=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c');
export function pageMetadata(title:string,description:string,path:string,image='/images/coastal-sunny.jpg'):Metadata{return {title,description,robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},alternates:{canonical:siteUrl+path},openGraph:{type:'website',siteName:'Khetan Ajeya',locale:'en_IN',title,description,url:siteUrl+path,images:[{url:siteUrl+image}]},twitter:{card:'summary_large_image',title,description,images:[siteUrl+image]}};}
