'use client';
import {useEffect,useState} from 'react';
import {Recommendation,useAssessment,signIn} from './first-mission';
import {ArrowRight} from 'lucide-react';
import {useCoach} from './coach-context';
import {recommend,type Learner} from '../lib/adaptive';
import {missions,missionFor,type PowerId} from '../lib/power-engine';
import {localDay} from '../lib/records';
import './next-win.css';
export default function NextWin({onStart,compact=false}:{onStart?:(power:PowerId)=>void;compact?:boolean}){
 const data=useAssessment();const c=useCoach(),[editing,setEditing]=useState(false),[draft,setDraft]=useState(c.profile),[saving,setSaving]=useState(false),[skip,setSkip]=useState<PowerId>();
 useEffect(()=>{if(!editing)setDraft(c.profile);},[c.profile,editing]);
 const rec=recommend(c.profile,c.records,localDay(),skip),m=missionFor(rec.power)!;
 function field<K extends keyof Learner>(key:K,value:Learner[K]){setDraft(p=>({...p,[key]:value}));}
 async function save(){setSaving(true);if(await c.save(draft)){setEditing(false);setSkip(undefined);}setSaving(false);}
 function start(){if(onStart)onStart(m.id);else if(location.pathname==='/'){window.dispatchEvent(new CustomEvent('operator-start-lesson',{detail:{power:m.id}}));}else location.assign('/?workspace=1&lesson='+m.id+'#powers');}
 if(c.state==='loading')return <div className="next-win" role="status">Finding your starting point…</div>;
 if(data&&!editing&&!c.configured&&!c.records.some(r=>r.kind==='runs'&&!r.archived)&&(c.state==='guest'||c.state==='ready'))return <><Recommendation data={data} start={id=>{if(c.state==='guest')location.assign('/?power='+id+'#powers');else if(onStart)onStart(id);else location.assign('/?workspace=1&lesson='+id+'#powers')}}/>{c.state==='ready'&&<button className="op-text-button" onClick={()=>setEditing(true)}>Customize my goals</button>}</>;
 if(c.state==='guest')return <div className="next-win"><p>A playbook that learns with you.</p><a href={signIn(location.pathname+location.search+location.hash)}>Sign in to shape your next lesson <ArrowRight size={14}/></a></div>;
 if(c.state==='error')return <div className="next-win"><p>{c.error}</p><button onClick={()=>void c.reload()}>Retry</button></div>;
 return <section className={'next-win '+(compact?'nw-compact':'')} aria-label="Your next win">
 {editing||!c.configured?<><span className="eyebrow">MAKE THIS YOURS</span><h3>What do you want to get better at?</h3><form onSubmit={e=>{e.preventDefault();void save();}}><fieldset disabled={saving}>
 <label>One goal<textarea required minLength={3} maxLength={500} rows={2} value={draft.goal} onChange={e=>field('goal',e.target.value)} placeholder="Describe something getting stuck in your real work."/></label>
 <div className="nw-pair"><label>Time today<select value={draft.minutes} onChange={e=>field('minutes',Number(e.target.value))}>{[5,15,30,60].map(n=><option key={n} value={n}>{n} minutes</option>)}</select></label><label>Tools you use<input maxLength={300} value={draft.tools} onChange={e=>field('tools',e.target.value)} placeholder="Optional"/></label></div>
 <details><summary>Learning preferences</summary><label>Current focus<select value={draft.focus} onChange={e=>field('focus',e.target.value as Learner['focus'])}><option value="auto">Help me choose</option>{missions.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><label>How should I help?<select value={draft.support} onChange={e=>field('support',e.target.value as Learner['support'])}><option>Guide me</option><option>Let me try</option></select></label><label>What else should I remember?<textarea rows={2} maxLength={500} value={draft.notes} onChange={e=>field('notes',e.target.value)}/></label></details>
 <div className="nw-actions"><button className="nw-primary" type="submit">{saving?'Saving…':'Find my next win'}<ArrowRight size={15}/></button>{c.configured&&<button type="button" onClick={()=>setEditing(false)}>Cancel</button>}</div><small>Saved privately to your account. You can change this anytime.</small></fieldset></form></>:<><span className="eyebrow">YOUR NEXT WIN · {c.profile.minutes} MINUTES SET ASIDE</span><h3>{m.mission}.</h3><p>{rec.reason}</p><div className="nw-actions"><button className="nw-primary" onClick={start}>Start<ArrowRight size={16}/></button><button onClick={()=>setEditing(true)}>Adjust my path</button><button aria-label="Suggest a different mission" onClick={()=>setSkip(m.id)}>Try another</button></div></>}
 {c.error&&<p role="alert">{c.error} <button onClick={()=>void c.reload()}>Reload saved profile</button></p>}
 </section>;
}
