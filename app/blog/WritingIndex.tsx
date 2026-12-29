'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {Listing} from '@/data/articles';
import {track} from '@/lib/analytics';

const size=8;
export function WritingIndex({entries}:{entries:Listing[]}) {
  const [q,setQ]=useState('');
  const [page,setPage]=useState(0);
  const [featured,setFeatured]=useState(false);
  const matches=entries.filter(a=>(!featured||a.featured)&&[a.title,a.excerpt,a.category,...a.tags].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  return <>
    <form className="my-8 flex gap-2" onSubmit={e=>{e.preventDefault();if(q.trim())track('article_search')}}>
      <input type="search" aria-label="Search articles" placeholder="Search articles, categories or tags" className="control min-w-0 flex-1" value={q} onChange={e=>{setQ(e.target.value);setPage(0)}}/>
      <button className="control primary">Search</button>
    </form>
    <div className="mb-5 flex flex-wrap items-center gap-2">
      {[false,true].map(f=><button key={String(f)} className={'control '+(f===featured?'primary':'')} aria-pressed={f===featured} onClick={()=>{setPage(0);setFeatured(f)}}>{f?'Featured':'Latest'}</button>)}
      <span className="ml-auto text-sm text-muted" role="status">{matches.length} results</span>
    </div>
    {matches.slice(page*size,page*size+size).map(a=><article className="grid gap-3 border-t border-border py-7" key={a.slug}>
      <p className="text-sm text-muted">{a.featured?'Featured · ':''}{a.date.slice(0,10)} · {a.minutes} min read</p>
      <h2 className="break-words"><Link href={'/blog/'+a.slug} className="hover:underline">{a.title}</Link></h2>
      <p>{a.excerpt}</p>
      <div className="flex flex-wrap gap-2"><Link className="chip" href={'/blog/category/'+a.categorySlug}>{a.category}</Link>
        {a.tags.map((tag,i)=><Link key={a.tagSlugs[i]} className="chip" href={'/blog/tag/'+a.tagSlugs[i]}>#{tag}</Link>)}</div>
    </article>)}
    {matches.length>size&&<nav aria-label="Article pages" className="flex items-center justify-between">
      <button className="control" disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
      <span aria-live="polite">{page+1} / {Math.ceil(matches.length/size)}</span>
      <button className="control" disabled={(page+1)*size>=matches.length} onClick={()=>setPage(page+1)}>Next</button>
    </nav>}
  </>
}
