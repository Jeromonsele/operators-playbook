'use client';
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {defaultLearner,type Learner} from '../lib/adaptive';
import type {RecordItem} from '../lib/records';
type Generator=(instruction:string,source:string)=>Promise<string|null>;
type Coach={profile:Learner;configured:boolean;records:RecordItem[];state:'loading'|'ready'|'guest'|'error';error:string;save:(p:Learner)=>Promise<boolean>;reload:()=>Promise<void>;refreshRecords:()=>Promise<void>;modelState:string;register:(g:Generator|null,state:string)=>void;generate:Generator};
const Context=createContext<Coach|null>(null);
export function useCoach(){const c=useContext(Context);if(!c)throw Error('Coach provider missing');return c;}
export default function CoachProvider({children}:{children:ReactNode}){
 const [modelState,setModelState]=useState('loading');
 const [profile,setProfile]=useState(defaultLearner),[configured,setConfigured]=useState(false),[records,setRecords]=useState<RecordItem[]>([]),[state,setState]=useState<Coach['state']>('loading'),[error,setError]=useState('');const revision=useRef(0),saving=useRef(false),generator=useRef<Generator|null>(null),sequence=useRef(0);
 async function refreshRecords(){try{const r=await fetch('/api/records');if(r.ok){const d=await r.json() as {records:RecordItem[]};setRecords(d.records);}else if(r.status===401){setRecords([]);setProfile(defaultLearner);setConfigured(false);setState('guest');}}catch{/* Profile remains available; no new records are claimed. */}}
 async function reload(){const id=++sequence.current;try{const r=await fetch('/api/coach');if(id!==sequence.current)return;if(r.status===401){setProfile(defaultLearner);setConfigured(false);setRecords([]);revision.current=0;setState('guest');return;}const d=await r.json() as {profile:Learner;revision:number;error?:string};if(!r.ok)throw Error(d.error||'Could not load profile.');setProfile(d.profile||defaultLearner);setConfigured(!!d.profile);revision.current=d.revision;setState('ready');setError('');await refreshRecords();}catch{if(id===sequence.current){setState('error');setError('Your learning profile could not be loaded. Retry before making changes.');}}}
 useEffect(()=>{void reload();const changed=()=>void refreshRecords();window.addEventListener('operator-records-changed',changed);return()=>{sequence.current++;window.removeEventListener('operator-records-changed',changed);};},[]);
 async function save(p:Learner){if(saving.current)return false;saving.current=true;setError('');try{const r=await fetch('/api/coach',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({profile:p,revision:revision.current})});const d=await r.json() as {profile:Learner;revision:number;error?:string};if(!r.ok)throw Error(d.error||'Profile save failed.');setProfile(d.profile);setConfigured(true);revision.current=d.revision;return true;}catch(e){setError((e as Error).message);return false;}finally{saving.current=false;}}
 return <Context.Provider value={{profile,configured,records,state,error,save,reload,refreshRecords,modelState,register:(g,state)=>{generator.current=g;setModelState(state);},generate:(i,s)=>generator.current?.(i,s)||Promise.resolve(null)}}>{children}</Context.Provider>;
}
