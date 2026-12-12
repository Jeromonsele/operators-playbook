import {cookies} from 'next/headers';
import {SITE_ORIGIN,LIVE_ORIGIN} from './hosting-crypto';
export const SESSION='__Host-op-session';
export const FLOW='__Host-op-login';
export const cookieOptions={httpOnly:true,secure:true,sameSite:'lax' as const,path:'/'};
export function backendHeaders(session?:string){
 const key=process.env.HOSTING_BRIDGE_KEY,bypass=process.env.SITES_SERVICE_TOKEN;
 if(!key||!bypass)throw new Error('The workbook connection is not configured.');
 return {'Content-Type':'application/json','OAI-Sites-Authorization':`Bearer ${bypass}`,'x-operator-key':key,...(session?{'x-operator-session':session}:{})};
}
export async function relay(req:Request){
 const path=new URL(req.url).pathname;
 if(!['/api/admin','/api/admin/access','/api/admin/briefs','/api/admin/notion','/api/coach','/api/records','/api/workbook','/api/runs/keep','/api/leads','/api/consultations'].includes(path))return Response.json({error:'Not found'},{status:404});
 const mutating=!['GET','HEAD'].includes(req.method);
 const origin=req.headers.get('origin');
 if(mutating&&(origin!==LIVE_ORIGIN||req.headers.get('sec-fetch-site')==='cross-site'))return Response.json({error:'Invalid origin.'},{status:403});
 const token=(await cookies()).get(SESSION)?.value;
 if(!token)return Response.json({error:'Sign in to open your workspace.'},{status:401,headers:{'Cache-Control':'no-store'}});
 if(!/^[A-Za-z0-9_-]{43}$/.test(token))return Response.json({error:'Please sign in again.'},{status:401});
 const body=mutating?await req.text():undefined;
 if(body&&body.length>250000)return Response.json({error:'Request too large.'},{status:413});
 try{
  const upstream=await fetch(SITE_ORIGIN+path,{method:req.method,headers:{...backendHeaders(token),Origin:SITE_ORIGIN},body,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)});
  if(!upstream.headers.get('content-type')?.includes('application/json'))throw new Error('Invalid backend response');
  return new Response(await upstream.text(),{status:upstream.status,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store','Vary':'Cookie'}});
 }catch{return Response.json({error:'Your workspace could not be reached. Please retry.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
