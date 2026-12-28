import { Hero } from '@/components/hero/Hero';
import { ProjectBrowser } from '@/components/projects/ProjectBrowser';
import { getFeaturedProjects } from '@/lib/get-projects';
import { getProfile } from '@/lib/get-profile';
import Script from 'next/script';

export const revalidate = 60;

export default async function Home() {
  const [profile, projects] = await Promise.all([getProfile(), getFeaturedProjects()]);
  return (
    <div className="wrap">
      <Hero profile={profile} />
      <ProjectBrowser projects={projects} featured />
      <Script
        id="tawk-to"
        src="https://embed.tawk.to/6a8ee09ab56df5344af1eedd/1k0v1qnag"
        strategy="afterInteractive"
        crossOrigin="anonymous"
      />
    </div>
  );
}
