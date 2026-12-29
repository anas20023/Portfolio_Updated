export const metadata = {alternates:{canonical:'/'}};
import { Hero } from '@/components/hero/Hero';
import { ProjectBrowser } from '@/components/projects/ProjectBrowser';
import { getFeaturedProjects } from '@/lib/get-projects';
import { getProfile } from '@/lib/get-profile';
import Link from 'next/link';
import { MessagesSquare, BriefcaseBusiness, FlaskConical } from 'lucide-react';

export const revalidate = 60;

export default async function Home() {
  const [profile, projects] = await Promise.all([getProfile(), getFeaturedProjects()]);
  return (
    <div className="wrap">
      <Hero profile={profile} />
      <nav aria-label="Portfolio tools" className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
        <Link href="/ask" className="flex items-center gap-2 py-2 hover:underline"><MessagesSquare size={16}/>Ask about Anas</Link>
        <Link href="/recruiter" className="flex items-center gap-2 py-2 hover:underline"><BriefcaseBusiness size={16}/>Recruiter mode</Link>
        <Link href="/lab" className="flex items-center gap-2 py-2 hover:underline"><FlaskConical size={16}/>Engineering lab</Link>
      </nav>
      <ProjectBrowser projects={projects} featured />

    </div>
  );
}
