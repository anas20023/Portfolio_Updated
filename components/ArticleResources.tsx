import { readResources } from '@/lib/resources';
import { ResourceLinks } from './ResourceLinks';

export async function ArticleResources({slug}:{slug:string}){
  const items = await readResources(slug).catch(()=>[]);
  return items.length ? <section className="mt-10">
    <h2>Related resources</h2>
    <ResourceLinks items={items}/>
  </section> : null;
}
