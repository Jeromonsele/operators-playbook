import {backendHeaders} from '@/lib/live-hosting';
import {SITE_ORIGIN,equalSecret} from '@/lib/hosting-crypto';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function GET(req:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||!await equalSecret(req.headers.get('authorization')||'','Bearer '+secret))return Response.json({error:'Unauthorized'},{status:401});
 const start=Date.now();let processed=0,pending=0;
 try{do{
  const r=await fetch(SITE_ORIGIN+'/api/hosting/notion-sync',{method:'POST',headers:backendHeaders(),redirect:'error',signal:AbortSignal.timeout(19000),cache:'no-store'});
  if(!r.ok)throw Error('Notion sync unavailable');const result=await r.json();
  if(!result.configured)return Response.json({configured:false},{headers:{'Cache-Control':'no-store'}});
  pending=result.pending;processed++;
  if(pending)await new Promise(resolve=>setTimeout(resolve,1100));
 }while(pending&&processed<20&&Date.now()-start<35000);
 return Response.json({attempts:processed,pending},{headers:{'Cache-Control':'no-store'}});
 }catch{return Response.json({error:'Retry scheduled on the next run.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
