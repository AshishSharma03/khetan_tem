import {NextResponse} from 'next/server';
import type {NextRequest} from 'next/server';

// Routes are case-sensitive, so send any other spelling of /Admin to the real page.
export function proxy(req:NextRequest){
 const {pathname}=req.nextUrl;
 if(pathname!=='/Admin'&&pathname.toLowerCase()==='/admin')return NextResponse.redirect(new URL('/Admin',req.url));
 return NextResponse.next();
}
export const config={matcher:'/admin'};
