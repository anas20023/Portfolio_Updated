import {published} from '@/data/articles';
import {siteConfig} from '@/lib/constants';

export const dynamic='force-static';
const xml=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function GET(){
  const base=xml(siteConfig.url)+'/blog';
  const items=published.map(a=>{
    const url=base+'/'+encodeURIComponent(a.slug);
    return `<item><title>${xml(a.title)}</title><link>${url}</link><guid>${url}</guid><description>${xml(a.description)}</description><pubDate>${new Date(a.date).toUTCString()}</pubDate></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(siteConfig.name)} – Technical writing</title><link>${base}</link><description>Engineering notes</description>${items.join('')}</channel></rss>`,{headers:{'Content-Type':'application/rss+xml; charset=utf-8'}});
}
