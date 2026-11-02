import type { NextConfig } from 'next';
import { backendUrl } from './lib/backend';
const nextConfig: NextConfig = { devIndicators: false, async rewrites(){return ['/api/admin','/api/admin/:path*','/api/customer-registration','/api/media/:path*'].map(source=>({source,destination:backendUrl+source}))}, async headers(){return [{source:"/video-quality-preview.html",headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]},{source:"/api/admin/:path*",headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]}]} };
export default nextConfig;
