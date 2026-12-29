'use client';

import { useSyncExternalStore } from 'react';
import type { EventName } from './events';

export type Consent = { analytics:boolean; recordings:boolean; ads:boolean };
const none: Consent = { analytics:false, recordings:false, ads:false };
const key='portfolio-consent-v1';
function snapshot() {
  try { return localStorage.getItem(key) } catch { return null }
}
function subscribe(callback:()=>void) {
  window.addEventListener('storage',callback);
  window.addEventListener(key,callback);
  return ()=>{ window.removeEventListener('storage',callback); window.removeEventListener(key,callback) };
}
function read(raw:string|null) {
  try {
    const state=JSON.parse(raw || '{}');
    return {analytics:state.analytics===true,recordings:state.recordings===true,ads:state.ads===true};
  } catch {return none}
}
export function useConsent():Consent {
  return read(useSyncExternalStore(subscribe,snapshot,()=>null));
}
export function saveConsent(state:Consent) {
  localStorage.setItem(key,JSON.stringify(state));
  if(!state.analytics){
    localStorage.removeItem('portfolio-visitor');
    sessionStorage.removeItem('portfolio-session');
  }

}

export const gaId=process.env.NEXT_PUBLIC_GA_ID || '';
export const clarityId=process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || '';
export const production=process.env.NODE_ENV==='production';
export const canRecord=(path:string)=>['/about','/experience'].includes(path);

declare global {
  interface Window {
    dataLayer?: unknown[];
    clarity?: (...args:unknown[])=>void;
  }
}

export function gtag(...args:unknown[]) {
  if(!args.length)return;
  // The Google command queue uses the arguments object.
  (window.dataLayer ??= []).push(arguments);
}

let last = '';
let lastTime=0;
export function track(event: EventName, slug?:string, value?:number, path=location.pathname) {
  if(!production || !read(snapshot()).analytics || path.startsWith('/admin') || path.startsWith('/api')) return;
  if(!/^\/[a-zA-Z0-9/_-]*$/.test(path) || ['purchase_completed','meeting_booked'].includes(event))return;
  const safeSlug=slug && /^[a-zA-Z0-9_-]{1,120}$/.test(slug)?slug:undefined;
  const fingerprint=[event,path,safeSlug].join(':');
  if(last===fingerprint && Date.now()-lastTime<750)return;
  last=fingerprint;
  lastTime=Date.now();
  try {
    const visitor=localStorage.getItem('portfolio-visitor')||crypto.randomUUID();
    const session=sessionStorage.getItem('portfolio-session')||crypto.randomUUID();
    localStorage.setItem('portfolio-visitor',visitor);
    sessionStorage.setItem('portfolio-session',session);
    const referrer=document.referrer?new URL(document.referrer).hostname:undefined;
    const body=JSON.stringify({id:crypto.randomUUID(),consent:true,event,path,visitor,session,slug:safeSlug,value,referrer});
    void fetch('/api/events',{method:'POST',body,keepalive:true,headers:{'Content-Type':'application/json'}}).catch(()=>{});
    if(/^G-[A-Z0-9]+$/.test(gaId)) gtag('event',event,{page_location:location.origin+path,page_referrer:referrer?'https://'+referrer:'',slug:safeSlug,value});
  } catch { /* Storage may be unavailable in a private browsing session. */ }
}
