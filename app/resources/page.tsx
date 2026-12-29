import Link from 'next/link';
import { readResources } from '@/lib/resources';
import { ResourceLinks } from '@/components/ResourceLinks';

export const metadata = { title:'Resources' };
export const revalidate = 300;

export default async function Resources(){
  const items = await readResources('').catch(()=>null);
  return <div className="wrap page max-w-3xl">
    <h1>Resources</h1>
    <div className="my-8 flex flex-wrap gap-3">
      <Link className="control primary" href="/tools">Developer tools</Link>
      <Link className="control" href="/lab">Engineering lab</Link>
      <Link className="control" href="/blog">Technical writing</Link>
    </div>
    <h2>External resources</h2>
    {items?.length ? <ResourceLinks items={items}/> :
      <p role="status" className="mt-4 text-muted">{items ? 'No external resources published yet.' : 'External resources are temporarily unavailable.'}</p>}
    <Link className="mt-6 inline-block text-sm underline" href="/affiliate-disclosure">Affiliate disclosure</Link>
  </div>
}
