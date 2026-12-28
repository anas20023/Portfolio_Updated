import { cache } from 'react';
import { connectDB } from '@/lib/db';
import { SiteContentModel } from '@/models/SiteContent';
import { skills } from '@/data/projects';
import { education, services, leadership, competitiveProgramming } from '@/data/extras';

const defaults = { skills, services, education, leadership, competitiveProgramming };
export type SiteContentData = typeof defaults;

export async function readSiteContent(): Promise<SiteContentData> {
  await connectDB();
  const doc = await SiteContentModel.findOne({ key: 'main' }).lean();
  if (!doc) return defaults;

  // Older partial saves created empty arrays even for sections never edited.
  // A deliberate save of an empty list must stay empty.
  const saved = doc.savedSections ?? [];
  return {
    skills: doc.skills?.length || saved.includes('skills') ? doc.skills ?? [] : skills,
    services: doc.services?.length || saved.includes('services') ? doc.services ?? [] : services,
    education: doc.education?.length || saved.includes('education') ? doc.education ?? [] : education,
    leadership: doc.leadership?.length || saved.includes('leadership') ? doc.leadership ?? [] : leadership,
    competitiveProgramming: { ...competitiveProgramming, ...doc.competitiveProgramming },
  };
}

export const getSiteContent = cache(async (): Promise<SiteContentData> => {
  try {
    return await readSiteContent();
  } catch {
    console.warn('[getSiteContent] Using static fallback');
    return defaults;
  }
});
