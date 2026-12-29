import { tools } from '@/lib/tools';
import {getPublished} from '@/lib/blog';
import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/constants';
import { getAllProjects } from '@/lib/get-projects';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url || 'https://anasibnbelal.vercel.app';
  const [projects,published]=await Promise.all([getAllProjects(),getPublished()]);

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
    ...published.map(a=>({url:baseUrl+'/blog/'+a.slug,lastModified:a.updated})),
    ...[...new Set(published.flatMap(a=>['/blog/category/'+a.categorySlug,...a.tagSlugs.map(t=>'/blog/tag/'+t)]))].map(path=>({url:baseUrl+path})),
    ...projectRoutes,
  ];
}

