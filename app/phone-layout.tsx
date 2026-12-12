'use client';
import {useEffect,useRef,useState,type RefObject} from 'react';

// Follow the visible viewport when a phone keyboard reduces the usable screen.
// Pinch zoom remains under the reader's control.
export default function PhoneLayout(){
 useEffect(()=>{
  const root=document.documentElement,viewport=window.visualViewport;
  function update(){
   const phone=window.matchMedia('(max-width: 1024px)').matches;
   const normalScale=!viewport||viewport.scale<=1.01;
   const height=phone&&normalScale&&viewport?viewport.height:window.innerHeight;
   const top=phone&&normalScale&&viewport?viewport.offsetTop:0;
   root.style.setProperty('--visible-height',height+'px');root.style.setProperty('--visible-top',top+'px');
   const typing=document.activeElement?.matches('input:not([type=checkbox]):not([type=radio]),textarea,select');
   root.dataset.phoneKeyboard=phone&&normalScale&&typing&&(height<window.innerHeight-120||height<500)?'open':'closed';
  }
  update();window.addEventListener('resize',update);viewport?.addEventListener('resize',update);viewport?.addEventListener('scroll',update);document.addEventListener('focusin',update);document.addEventListener('focusout',update);
  return()=>{window.removeEventListener('resize',update);viewport?.removeEventListener('resize',update);viewport?.removeEventListener('scroll',update);document.removeEventListener('focusin',update);document.removeEventListener('focusout',update);root.style.removeProperty('--visible-height');root.style.removeProperty('--visible-top');delete root.dataset.phoneKeyboard;};
 },[]);
 return null;
}

export function usePhoneDialog(open:boolean,onClose:()=>void,ref:RefObject<HTMLElement|null>){
 const [phone,setPhone]=useState(false),close=useRef(onClose);close.current=onClose;
 useEffect(()=>{const media=window.matchMedia('(max-width: 1024px)'),update=()=>setPhone(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
 useEffect(()=>{
  if(!phone||!open||!ref.current)return;
  const previous=document.activeElement as HTMLElement|null,node=ref.current;
  const controls=()=>Array.from(node.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),select:not(:disabled),summary,[tabindex="0"]')).filter(e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden');
  controls()[0]?.focus({preventScroll:true});
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();close.current();}if(e.key==='Tab'){const list=controls(),first=list[0],last=list.at(-1);if(!first){e.preventDefault();return;}if(e.shiftKey&&(document.activeElement===first||!node.contains(document.activeElement))){e.preventDefault();last?.focus();}else if(!e.shiftKey&&(document.activeElement===last||!node.contains(document.activeElement))){e.preventDefault();first.focus();}}};
  node.addEventListener('keydown',key);return()=>{node.removeEventListener('keydown',key);if(previous?.isConnected)previous.focus({preventScroll:true});};
 },[open,phone,ref]);
 return phone;
}
