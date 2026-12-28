import { getAllProjects } from '@/lib/get-projects';
import { published } from '@/data/articles';
import { stripMarkdown } from '@/lib/markdown';

export const revalidate = 300;

export async function GET() {
  const projects = await getAllProjects();
  return Response.json([
    ...projects.map(p=>({label:stripMarkdown(p.title), href:'/project/'+p.slug, keywords:p.techStack.join(' ')})),
    ...published.map(a=>({label:a.title, href:'/blog/'+a.slug, keywords:[a.category,...a.tags].join(' ')})),
  ]);
}
