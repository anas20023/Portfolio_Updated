import Link from 'next/link';
import {published} from '@/data/articles';
import {WritingIndex} from './WritingIndex';

export const metadata={title:'Technical writing', description:'Engineering notes by Anas Ibn Belal',alternates:{types:{'application/rss+xml':'/rss.xml'}}};
export default function Blog(){
  return <section className="wrap page">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1>Technical writing</h1><a className="control" href="/rss.xml">RSS feed</a>
    </div>
    {published.length ? <WritingIndex entries={published.map(({slug,title,category,tags,description,date})=>({slug,title,category,tags,description,date}))}/> :
      <div className="mt-10 border-t border-border pt-8">
        <p className="mb-5 text-muted">No articles published yet. Explore working examples in the lab or read project case studies.</p>
        <Link href="/lab" className="control primary">Engineering lab</Link> <Link className="control" href="/project">Projects</Link>
      </div>}
  </section>
}
