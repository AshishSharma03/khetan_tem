import type {MetadataRoute} from 'next';
import {siteUrl} from '../lib/seo';
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',allow:'/',disallow:['/effred_test_kit','/Admin','/api/admin','/customer-registration','/qr','/video-quality-preview.html']},sitemap:siteUrl+'/sitemap.xml'};}
