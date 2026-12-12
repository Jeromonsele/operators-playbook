import {NextResponse} from 'next/server';
import {randomToken,digest,safeReturn,SITE_ORIGIN} from '@/lib/hosting-crypto';
import {FLOW,cookieOptions} from '@/lib/live-hosting';
export async function GET(req:Request){
 const state=randomToken(),verifier=randomToken(),returnTo=safeReturn(new URL(req.url).searchParams.get('return_to'));
 const target=new URL('/connect-vercel',SITE_ORIGIN);target.searchParams.set('state',state);target.searchParams.set('challenge',await digest(verifier));
 const response=NextResponse.redirect(target);response.headers.set('Cache-Control','no-store');response.headers.set('Referrer-Policy','no-referrer');
 response.cookies.set(FLOW,JSON.stringify({state,verifier,returnTo,expires:Date.now()+600000}),{...cookieOptions,maxAge:600});return response;
}
