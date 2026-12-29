import {NextResponse,type NextRequest} from 'next/server';
import {checkAdmin} from '@/lib/owner';

export async function proxy(req:NextRequest) {
  const path=req.nextUrl.pathname;
  let response=NextResponse.next();
  if(path.startsWith('/admin') && path!=='/admin/login' && !await checkAdmin(req.headers)){
    response=NextResponse.redirect(new URL('/admin/login',req.url));
  } else if(!['GET','HEAD','OPTIONS'].includes(req.method) &&
    req.headers.get('origin')!==new URL(process.env.BETTER_AUTH_URL||'http://localhost:3000').origin){
    response=NextResponse.json({error:'Invalid origin'},{status:403});
  }
  response.headers.set('Cache-Control','private, no-store');
  response.headers.set('X-Robots-Tag','noindex, nofollow');
  return response;
}

export const config={matcher:['/admin/:path*','/api/admin/:path*','/api/seed']};
