'use client';

import {useEffect, useRef} from 'react';
import {usePathname} from 'next/navigation';
import {useReportWebVitals} from 'next/web-vitals';
import Script from 'next/script';
import {canRecord, clarityId,gaId,gtag,production,track,useConsent} from '@/lib/analytics';

function vital({name,value}:{name:string;value:number}){
  if(name==='LCP'||name==='CLS'||name==='INP')track(name,undefined,value);
}

export function Telemetry(){
  const path=usePathname();
  const {analytics,recordings}=useConsent();
  const ga=production&&analytics&&/^G-[A-Z0-9]+$/.test(gaId);
  const record=production&&recordings&&canRecord(path)&&/^[a-zA-Z0-9]+$/.test(clarityId);
  const configured=useRef(false);
  useReportWebVitals(vital);

  useEffect(()=>{
    if(!record)return;
    return ()=>{window.clarity?.('stop')};
  },[record]);
  useEffect(()=>{
    if(!analytics||!production)return;
    if(ga&&!configured.current){
      configured.current=true;
      gtag('js',new Date());
      gtag('config',gaId,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+path,page_referrer:''});
    }
    track('page_view');
    const slug=path.split('/')[2];
    if(/^\/project\/[^/]+$/.test(path))track('project_view',slug);
    const article=/^\/blog\/[^/]+$/.test(path);
    if(article && document.querySelector('article[data-article-slug]'))track('article_view',slug);
    if(path==='/ask')track('ai_assistant_opened');
    let started=document.hidden?0:Date.now();
    function flush(){
      if(started) {
        const seconds=Math.floor((Date.now()-started)/1000);
        if(seconds>0)track('engagement',slug,Math.min(seconds,3600),path);
        started=0;
      }
    }
    function visibility(){if(document.hidden)flush();else started=Date.now()}
    function click(e:MouseEvent){
      const a=e.target instanceof Element?e.target.closest('a'):null;
      if(!a||!e.isTrusted)return;
      if(a.hasAttribute('download'))track('resume_download');
      else if(a.hostname==='github.com')track('github_click',slug);
      else if(/(^|\.)linkedin\.com$/.test(a.hostname))track('linkedin_click');
      else if(a.dataset.demo)track('project_demo_click',a.dataset.demo);
      else if(article&&a.closest('article'))track('article_cta_click',slug);
    }
    let done=false;
    function scroll(){
      const body=document.querySelector('article .markdown');
      if(article&&!done&&body&&window.scrollY>0&&body.getBoundingClientRect().bottom<=window.innerHeight){
        done=true;track('article_read_complete',slug);
      }
    }
    const error=()=>track('frontend_error');
    window.addEventListener('error',error);
    window.addEventListener('unhandledrejection',error);
    window.addEventListener('pagehide',flush);
    document.addEventListener('visibilitychange',visibility);
    document.addEventListener('click',click);
    if(article)window.addEventListener('scroll',scroll,{passive:true});
    return ()=>{
      flush();
      window.removeEventListener('error',error);
      window.removeEventListener('unhandledrejection',error);
      window.removeEventListener('pagehide',flush);
      document.removeEventListener('visibilitychange',visibility);
      document.removeEventListener('click',click);
      window.removeEventListener('scroll',scroll);
    };
  },[analytics,path,ga]);
  return <>
    {ga&&<Script id="ga" strategy="afterInteractive" src={'https://www.googletagmanager.com/gtag/js?id='+gaId}/>}
    {record&&<Script id="clarity" strategy="afterInteractive" src={'https://www.clarity.ms/tag/'+clarityId} onReady={()=>{if(canRecord(location.pathname)){window.clarity?.('start');window.clarity?.('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'})}else window.clarity?.('stop')}}/>}
  </>;
}
