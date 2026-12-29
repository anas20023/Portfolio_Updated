'use client';

import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { track } from '@/lib/analytics';
import type { Resource } from '@/lib/commerce';

export function ResourceLinks({items}:{items:Resource[]}) {
  return <>
    <p className="my-5 text-sm leading-relaxed text-muted">I may earn a commission if you buy through these links. <Link className="underline" href="/affiliate-disclosure">Affiliate disclosure</Link></p>
    {items.map(item=><div className="border-t border-border py-5" key={item.id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <a href={item.url} target="_blank" rel="sponsored nofollow noopener noreferrer"
          onClick={()=>track('affiliate_link_click',item.id)}
          className="inline-flex items-center gap-1 font-semibold underline underline-offset-4 [overflow-wrap:anywhere]">
          {item.name}<ArrowUpRight size={16} aria-hidden/>
        </a>
        <span className="chip">Affiliate link</span>
      </div>
      <p className="my-1 text-xs text-muted">{item.provider} · {new URL(item.url).hostname}</p>
      <p className="mt-3 leading-relaxed [overflow-wrap:anywhere]">{item.description}</p>
    </div>)}
  </>
}
