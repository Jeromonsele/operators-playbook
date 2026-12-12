// Only explicitly shared records are supplied by the server. No learner notes.
export async function memberId(userId) {
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('operators-playbook:member:'+userId));
 return 'op_'+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
export function richText(value) {
 const text=String(value??'');const chunks=[];
 for(let i=0;i<text.length;i+=1800)chunks.push({type:'text',text:{content:text.slice(i,i+1800)}});
 return chunks;
}
export async function recordProperties(row,kind,now) {
 const member=await memberId(row.user_id),data=kind==='brief'?JSON.parse(row.data):row;
 const rt=value=>({rich_text:richText(value)}),date=value=>({date:value?{start:value}:null});
 const properties={Name:{title:richText(data.name)},'Sync key':rt(kind+':'+member+':'+row.id),'Member ID':rt(member),'Record ID':rt(row.id),Type:{select:{name:kind==='lead'?'Assessment':'Consultation'}},Email:{email:data.email},Business:rt(data.business||''),Status:rt(row.status||'New'),'Contact permitted':{checkbox:kind==='lead'&&!!row.contact_consent},'Shared at':date(row.created_at),'Updated at':date(row.updated_at),'Source':rt(row.source||''),Campaign:rt(row.campaign||''),Assessment:rt(kind==='lead'?row.assessment:''),Brief:rt(kind==='brief'?data.brief:''),'Admin notes':rt(row.notes||''),'Outcome hours':{number:row.outcome_hours?Number(row.outcome_hours):null},'Outcome evidence':rt(row.outcome_evidence||''),'Outcome date':date(row.outcome_date),'Sharing permission':rt(kind==='lead'?row.consent_text:data.consent),'Synced at':date(now)};
 return {key:kind+':'+member+':'+row.id,properties};
}

export class NotionSyncError extends Error {
 constructor(message,retryAfter=60,definite=false){super(message);this.retryAfter=retryAfter;this.definite=definite;}
}
// A timed-out create may have succeeded. The caller persists uncertainty BEFORE
// sending it. Subsequent attempts query the stable key and never blindly recreate.
export async function pushRecord({token,sourceId,pageId,uncertain,record,onCreating,onRejected,fetcher=fetch}) {
 const call=async(path,method,body)=>{
  let response;
  try{response=await fetcher('https://api.notion.com/v1/'+path,{method,headers:{Authorization:'Bearer '+token,'Notion-Version':'2025-09-03','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(8000)});}catch{throw new NotionSyncError('Notion did not confirm the request. Recovery will check for an existing record.');}
  if(!response.ok){const retry=Math.min(86400,Math.max(60,Number(response.headers.get('retry-after'))||60));throw new NotionSyncError(response.status===401||response.status===403?'Notion connection needs access.':response.status===429?'Notion asked us to retry later.':response.status===404?'Notion destination or record is unavailable.':'Notion could not accept this update.',retry,response.status>=400&&response.status<500&&response.status!==408);}
  try{return await response.json();}catch{throw new NotionSyncError('Notion returned an unconfirmed result.');}
 };
 if(!pageId){
  const found=await call('data_sources/'+sourceId+'/query','POST',{filter:{property:'Sync key',rich_text:{equals:record.key}},page_size:2});
  if(!Array.isArray(found.results))throw new NotionSyncError('Notion search was not confirmed.');
  if(found.results.length>1||found.has_more)throw new NotionSyncError('Duplicate sync keys need review in Notion.',3600);
  pageId=found.results[0]?.id;
  if(!pageId&&uncertain)throw new NotionSyncError('An earlier create was not confirmed. Check Notion before creating another record.',3600);
 }
 if(pageId){
  const saved=await call('pages/'+pageId,'PATCH',{properties:record.properties});
  if(saved.id!==pageId)throw new NotionSyncError('Notion did not confirm the record update.');
  return pageId;
 }
 await onCreating();
 try{const saved=await call('pages','POST',{parent:{type:'data_source_id',data_source_id:sourceId},properties:record.properties});if(!saved.id)throw new NotionSyncError('Notion did not confirm the new record.');return saved.id;}
 catch(e){if(e.definite)await onRejected();throw e;}
}
