import { tools } from '@/lib/tools';
import { published } from '@/data/articles';
import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/constants';
import { getAllProjects } from '@/lib/get-projects';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url || 'https://anasibnbelal.vercel.app';
  const projects = await getAllProjects();

  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${baseUrl}/project/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: p.featured ? 0.8 : 0.6,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    ...siteConfig.navItems.map(({ href }) => ({
      url: baseUrl + href,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...tools.map(tool=>({url:baseUrl+tool.href})),
    ...published.map(a=>({url:baseUrl+'/blog/'+a.slug,lastModified:a.date})),
    ...projectRoutes,
  ];
}

