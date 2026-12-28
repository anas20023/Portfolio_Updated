import { cache } from 'react';
import { connectDB } from '@/lib/db';
import { ProjectModel } from '@/models/Project';
import { projects as staticProjects } from '@/data/projects';
import type { Project } from '@/data/types';

export const getAllProjects = cache(async (): Promise<Project[]> => {
  try {
    await connectDB();
    const dbProjects = await ProjectModel.find({}).sort({ createdAt: -1 }).lean();
    if (dbProjects && dbProjects.length > 0) {
      return dbProjects.map((p: any) => ({
        slug: p.slug,
        title: p.title,
        category: p.category,
        featured: p.featured ?? false,
        summary: p.summary,
        status: p.status,
        thumbnail: p.thumbnail,
        coverImage: p.coverImage || p.thumbnail,
        gallery: p.gallery || [],
        timeline: p.timeline || '',
        techStack: p.techStack || [],
        links: p.links || {},
        challenges: p.challenges || [],
        futurePlans: p.futurePlans || [],
      })).map(cleanLinks);
    }
  } catch (err: any) {
    // MongoDB might not be configured or offline yet in dev
    console.warn('[getAllProjects] Using static data fallback (MongoDB offline or unconfigured)');
  }
  return staticProjects.map(cleanLinks);
});

export const getFeaturedProjects = cache(async (): Promise<Project[]> => {
  const all = await getAllProjects();
  const featured = all.filter((p) => p.featured);
  return featured.length ? featured : all.slice(0, 4);
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | undefined> => {
  return (await getAllProjects()).find(p => p.slug === slug);
});

function cleanLinks(project: Project): Project {
  const { live, github } = project.links;
  return { ...project, links: {
    live: live?.includes('your-live-url') ? undefined : live,
    github: github?.includes('your-repository') || (project.slug === 'borrow-bee' && github?.includes('SDP3_Admin_Dashboard')) ? undefined : github,
  }};
}
