import { z } from 'zod';

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120).regex(/^[^\r\n]+$/),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(3).max(180).regex(/^[^\r\n]+$/),
  message: z.string().trim().min(10).max(6000),
});
const text = z.string().max(8000);
const label = z.string().trim().min(1).max(300);
const url = z.string().max(2048).url().regex(/^https?:\/\//i).or(z.literal(''));
const media = url.or(z.string().max(2048).regex(/^\/(?![\/\\])/));
const items = z.array(text).max(100);
export const projectSchema = z.object({
  slug: z.string().max(120).regex(/^[a-z0-9][a-z0-9_-]*$/),
  title: label, category: label, summary: z.string().trim().min(1).max(100000),
  status: z.enum(['Live', 'In Progress', 'Completed', 'Archived']),
  thumbnail: media, coverImage: media.optional(), gallery: z.array(media).max(30).optional(),
  timeline: text.optional(), techStack: items, featured: z.boolean(),
  links: z.object({ github: url.optional(), live: url.optional() }),
  challenges: items.optional(), futurePlans: items.optional(),
});
const count = z.number().int().nonnegative();
export const profileSchema = z.object({
  name: label, title: text, headline: text, motto: text, tagline: text, bio: text, summary: text,
  location: text, availability: text, currentFocus: text, email: z.string().email(),
  phone: text, resumeUrl: media, image: media, github: url, linkedin: url, techBadges: items,
  stats: z.object({ problemsSolved: count, githubRepos: count, githubStars: count, projects: count }),
  quickFacts: z.array(z.object({ label, value: text })).max(100),
  about: z.object({ whoIAm: text, whatIDo: text, interests: z.array(z.object({ name: label, description: text })).max(100) }),
});
export const idSchema = z.string().regex(/^[0-9a-f]{24}$/i);
export const leadPatch = z.object({
  id: idSchema, status: z.enum(['new','contacted','in_discussion','won','archived']).optional(),
  priority: z.enum(['low','normal','high']).optional(), note: z.string().trim().min(1).max(5000).optional(),
}).refine(value => value.status || value.priority || value.note);
