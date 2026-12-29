'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { useConsent } from '@/lib/analytics';
import { ads, adApproved } from '@/lib/commerce';

export function AdSlot(){
  const path = usePathname();
  const consent = useConsent();
  const requested = useRef(false);
  const slot = useRef<HTMLModElement>(null);
  if (process.env.NODE_ENV !== 'production' || !adApproved(ads,path)) return null;
  // Always reserve this space on eligible articles, even while consent loads.
  return <div className="my-8 flex h-[100px] justify-center min-[540px]:h-[60px] min-[840px]:h-[90px]">
    {consent.ads && <>
      <ins ref={slot} aria-label="Advertisement"
        className="adsbygoogle inline-block h-[100px] w-full max-w-[320px] min-[540px]:h-[60px] min-[540px]:max-w-[468px] min-[840px]:h-[90px] min-[840px]:max-w-[728px]"
        data-ad-client={ads.client} data-ad-slot={ads.slot}/>
      <Script strategy="afterInteractive" crossOrigin="anonymous"
        src={'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ads.client}
        onReady={()=>{
          if (!slot.current?.isConnected || requested.current) return;
          requested.current = true;
          const host = window as Window & {adsbygoogle?: object[]};
          try { (host.adsbygoogle ??= []).push({}); } catch { /* Blocked ads never interrupt reading. */ }
        }}/>
    </>}
  </div>
}
