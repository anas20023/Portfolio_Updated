import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getPublished} from '@/lib/blog';
import {WritingIndex} from './WritingIndex';

export async function topic(kind:'category'|'tag',slug:string){
  const entries=await getPublished(kind,slug);
  const first=entries[0]??notFound();
  const title=kind==='category'?first.category:'#'+first.tags[first.tagSlugs.indexOf(slug)];
  return {title,entries};
}

export async function Topic({kind,slug}:{kind:'category'|'tag';slug:string}){
  const {title,entries}=await topic(kind,slug);
  return <section className="wrap page">
    <Link href="/blog" className="control mb-6">All writing</Link>
    <h1>{title}</h1>
    <WritingIndex entries={entries}/>
  </section>
}
