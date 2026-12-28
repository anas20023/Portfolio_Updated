import { Experience } from '@/components/experience/Experience';
import { getSiteContent } from '@/lib/get-content';

export const metadata = { title: 'Experience' };
export const revalidate = 60;

export default async function ExperiencePage() {
  const { education, leadership, competitiveProgramming } = await getSiteContent();
  return <Experience education={education} leadership={leadership} competitiveProgramming={competitiveProgramming} />;
}
