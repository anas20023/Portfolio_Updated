'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {Article} from '@/data/articles';

export function WritingIndex({entries}:{entries:Omit<Article,'body'>[]}) {
  const [q,setQ]=useState('');
  const matches=entries.filter(a=>[a.title,a.description,a.category,...a.tags].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  return <>
    <input type="search" aria-label="Search articles" placeholder="Search articles, categories or tags" className="control mt-8 w-full" value={q} onChange={e=>setQ(e.target.value)}/>
    <p className="my-4 text-sm text-muted" role="status">{matches.length} results</p>
    {matches.map(a=><Link className="block border-t border-border py-6 hover:underline" href={'/blog/'+a.slug} key={a.slug}>
      <p className="text-sm text-muted">{a.date} · {a.category} · {a.tags.join(', ')}</p>
      <h2>{a.title}</h2><p>{a.description}</p>
    </Link>)}
  </>
}
