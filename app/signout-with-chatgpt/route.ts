import {cookies} from 'next/headers';
import {NextResponse} from 'next/server';
import {LIVE_ORIGIN,SITE_ORIGIN} from '@/lib/hosting-crypto';
import {SESSION,cookieOptions,backendHeaders} from '@/lib/live-hosting';
export async function GET(){
 const token=(await cookies()).get(SESSION)?.value;
 if(token){try{await fetch(SITE_ORIGIN+'/api/hosting/session',{method:'DELETE',headers:backendHeaders(token),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});}catch{}}
 const response=NextResponse.redirect(LIVE_ORIGIN);response.cookies.set(SESSION,'',{...cookieOptions,maxAge:0});response.headers.set('Cache-Control','no-store');return response;
}
