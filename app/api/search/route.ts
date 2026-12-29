import { observe } from '@/lib/observe';
import { getAllProjects } from '@/lib/get-projects';
import {getPublished} from '@/lib/blog';
import { stripMarkdown } from '@/lib/markdown';

export const revalidate = 300;

async function handleGET() {
  const [projects,published]=await Promise.all([getAllProjects(),getPublished()]);
  return Response.json([
    ...projects.map(p=>({label:stripMarkdown(p.title), href:'/project/'+p.slug, keywords:p.techStack.join(' ')})),
    ...published.map(a=>({label:a.title, href:'/blog/'+a.slug, keywords:[a.category,...a.tags].join(' ')})),
  ]);
}

export const GET = observe('/api/search (regeneration)', handleGET, true);
