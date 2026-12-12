import {missions, powerProgress} from './power-engine.ts';
import {localDay, recordText, type RecordItem} from './records.ts';

export type CompanionMode='home'|'chat'|'capture'|'map'|'focus'|'memory'|'rehearse'|'time'|'system'|'jordan';
export type RecordDraft=Pick<RecordItem,'kind'|'title'|'status'|'data'|'links'|'archived'>&Partial<Pick<RecordItem,'id'|'revision'>>;
export const companionModes=[
 {id:'capture',name:'Get it out of my head',detail:'Turn a brain dump into a next move.'},
 {id:'focus',name:'I have 12 minutes',detail:'Match real work to your time and energy.'},
 {id:'memory',name:'Pick up a thought',detail:'Continue where you left off.'},
 {id:'rehearse',name:'Practice the conversation',detail:'Try the words before the real moment.'},
 {id:'map',name:'See my superpowers',detail:'Find the evidence of what you can do.'},
 {id:'time',name:'See what changed',detail:'Keep an honest record of recovered time.'},
 {id:'system',name:'Make a win repeatable',detail:'Give a successful process a home.'},
 {id:'jordan',name:'Bring Jordan in',detail:'Share a useful brief and choose a time.'},
] as const;
export const freshDraft=(kind:RecordItem['kind'],title:string,data:Record<string,string>,status:string,links:string[]=[]):RecordDraft=>({kind,title,data,status,links,archived:false});
export function openThreads(records:RecordItem[]){return records.filter(r=>!r.archived&&r.kind==='threads'&&r.status==='Open').sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));}
export function nextMoves(records:RecordItem[],minutes:number,energy:string,today=localDay()){
 const rank:Record<string,number>={Low:1,Medium:2,High:3};
 return records.filter(r=>!r.archived&&((r.kind==='threads'&&r.status==='Open')||(r.kind==='commitments'&&!['Done','Waiting'].includes(r.status)))&&!!r.data.nextAction?.trim()&&Number(r.data.minutes)>0&&Number(r.data.minutes)<=minutes&&!!rank[r.data.energy]&&rank[r.data.energy]<=rank[energy])
 .sort((a,b)=>{const overdue=(r:RecordItem)=>r.data.due&&r.data.due<=today?0:1;return overdue(a)-overdue(b)||(a.data.due||'9999').localeCompare(b.data.due||'9999')||Number(a.data.minutes)-Number(b.data.minutes);}).slice(0,3);
}
export function captureFallback(source:string){
 const lines=source.split(/\n+|(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);
 const questions=lines.filter(s=>s.endsWith('?'));
 return {plan:lines.filter(s=>!s.endsWith('?')).map(s=>'• '+s).join('\n'),decisions:'',questions:questions.join('\n'),nextAction:''};
}
export function parsePlan(text:string){
 const out={plan:'',decisions:'',questions:'',nextAction:''};let key:keyof typeof out='plan';
 for(const line of text.split('\n')){const m=line.replace(/[*#]/g,'').match(/^\s*(PLAN|DECISIONS|QUESTIONS|NEXT ACTION)\s*:\s*(.*)$/i);if(m){key=({PLAN:'plan',DECISIONS:'decisions',QUESTIONS:'questions','NEXT ACTION':'nextAction'} as const)[m[1].toUpperCase() as 'PLAN'];out[key]+=m[2]+'\n';}else out[key]+=line+'\n';}
 return Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v.trim()])) as typeof out;
}
export function powerEvidence(id:string,records:RecordItem[]){
 const active=records.filter(r=>!r.archived);const progress=powerProgress(id,active,localDay());
 const kind:Record<string,string>={memory:'people',focus:'threads',followthrough:'commitments',capture:'meetings',team:'systems',proof:'results'};
 const evidence=active.filter(r=>r.data.power===id||r.kind===kind[id]||(id==='team'&&r.kind==='skills'));
 return {...progress,evidence};
}
export function timeComparison(r:RecordItem){
 if(r.kind!=='results'||r.data.unit!=='minutes per occurrence'||!['Measured','Estimate'].includes(r.status)||!r.data.before?.trim()||!r.data.after?.trim())return null;
 const before=Number(r.data.before),after=Number(r.data.after);if(!Number.isFinite(before)||!Number.isFinite(after)||before<0||after<0)return null;
 return {before,after,difference:before-after,measured:r.status==='Measured'};
}
export function consultationBrief(problem:string,tried:string,help:string,selected:RecordItem[]){
 return ['OPERATOR’S PLAYBOOK · CONVERSATION BRIEF',`What is getting stuck\n${problem.trim()}`,`What I have tried\n${tried.trim()||'Not yet recorded.'}`,`The help I want\n${help.trim()}`,selected.length?'Selected workbook evidence':'No workbook records included.',...selected.map(r=>recordText(r,selected))].join('\n\n').slice(0,12000);
}
export function systemTemplate(win:string,steps:string,check:string){return `OUTCOME\n${win}\n\nPROCEDURE\n${steps}\n\nACCEPTANCE CHECK\n${check}\n\nBefore the next run, confirm the owner, trigger and required inputs. Stop and ask the owner when the acceptance check fails.`;}
export function rehearsalPrompt(scenario:string,role:string,feedback=false){return feedback?`You are a practice coach. This is a rehearsal, not a real conversation. Read the supplied transcript. Quote one short phrase the user actually said, explain one strength and one improvement, then suggest a clearer version. Do not invent outcomes or scores. Under 130 words.`:`Role-play the other person in a practice conversation. You are ${role}. Situation: ${scenario.slice(0,700)}. Respond naturally in one or two sentences. Give the user a realistic question or objection. This is practice, not a real person. Do not write the user's answer. No claims about actual clients.`;}
export const powerOptions=missions.map(m=>({value:m.id,label:m.name}));
export function rehearsalFeedback(turns:{role:string;content:string}[]){
 const answer=turns.filter(t=>t.role==='user').at(-1)?.content.trim()||'';
 if(!answer)return 'Try a response first so the review can refer to your actual words.';
 const request=/\?|\b(can we|could you|please|would you|i need|i propose)\b/i.test(answer);
 const responsibility=/\bi (missed|will|can|should|did|forgot|own|take)\b/i.test(answer);
 return [`Your words\n“${answer}”`,`What is working\n${responsibility?'You name your own responsibility or next contribution.':request?'You make a request the other person can respond to.':'You have put the situation into words that we can now refine.'}`,`One improvement\n${request?'Make the request easy to answer. Name the one decision you need, then pause for their response.':'End with one specific request or question. Let the other person answer before adding more explanation.'}`,'Before the real conversation\nCheck the facts, keep unagreed dates as proposals, and agree on the next action together.'].join('\n\n');
}
