import type { NextConfig } from 'next';
const nextConfig: NextConfig = { devIndicators: false, async headers(){return [{source:"/video-quality-preview.html",headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]},{source:"/api/admin/:path*",headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]}]} };
export default nextConfig;
