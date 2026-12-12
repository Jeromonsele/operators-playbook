import {cookies} from 'next/headers';
import {NextResponse} from 'next/server';
import {LIVE_ORIGIN,SITE_ORIGIN,safeReturn,equalSecret} from '@/lib/hosting-crypto';
import {FLOW,SESSION,cookieOptions,backendHeaders} from '@/lib/live-hosting';
export async function GET(req:Request){
 const url=new URL(req.url),jar=await cookies();
 let flow;try{flow=JSON.parse(jar.get(FLOW)?.value||'');}catch{}
 const state=url.searchParams.get('state')||'',code=url.searchParams.get('code')||'';
 if(!flow||flow.expires<Date.now()||!await equalSecret(flow.state,state)||!/^[A-Za-z0-9_-]{43}$/.test(code))return new Response('Sign-in could not be verified. Return to the workbook and sign in again.',{status:400,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
 try{
  const exchange=await fetch(SITE_ORIGIN+'/api/hosting/session',{method:'POST',headers:backendHeaders(),body:JSON.stringify({code,verifier:flow.verifier}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
  const data=await exchange.json();if(!exchange.ok||!/^[A-Za-z0-9_-]{43}$/.test(data.token||''))throw new Error('Invalid exchange');
  const response=NextResponse.redirect(new URL(safeReturn(flow.returnTo),LIVE_ORIGIN));response.headers.set('Cache-Control','no-store');response.headers.set('Referrer-Policy','no-referrer');
  response.cookies.set(SESSION,data.token,{...cookieOptions,maxAge:86400*7});response.cookies.set(FLOW,'',{...cookieOptions,maxAge:0});return response;
 }catch{return new Response('Sign-in could not finish. Return to the workbook and try again.',{status:503,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});}
}
