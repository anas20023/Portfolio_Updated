import Link from 'next/link';
import {getPublished} from '@/lib/blog';
import {WritingIndex} from './WritingIndex';

export const dynamic='force-static';
export const revalidate=300;
export const metadata={title:'Technical writing',description:'Engineering notes by Anas Ibn Belal',alternates:{canonical:'/blog',types:{'application/rss+xml':'/rss.xml'}}};
export default async function Blog(){
  const published=await getPublished();
  return <section className="wrap page">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1>Technical writing</h1><a className="control" href="/rss.xml">RSS feed</a>
    </div>
    {published.length ? <WritingIndex entries={published}/> :
      <div className="mt-10 border-t border-border pt-8">
        <p className="mb-5 text-muted">No articles published yet. Explore working examples in the lab or read project case studies.</p>
        <Link href="/lab" className="control primary">Engineering lab</Link> <Link className="control" href="/project">Projects</Link>
      </div>}
  </section>
}
