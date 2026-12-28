import { getProfile } from '@/lib/get-profile';
import { getSiteContent } from '@/lib/get-content';
import { getAllProjects } from '@/lib/get-projects';
import { stripMarkdown as plain } from '@/lib/markdown';
import type { Portfolio } from '@/lib/terminal';
import { Console } from './Console';

export const metadata = {
  title: 'Developer terminal',
  description: 'Explore skills, projects and experience with a simulated portfolio terminal.',
};
export const revalidate = 60;

export default async function TerminalPage() {
  const [profile, content, projects] = await Promise.all([getProfile(), getSiteContent(), getAllProjects()]);
  const cp = content.competitiveProgramming;
  const timeline = content.education.map(item => ({
    text: plain([item.duration, item.degree, item.institution, item.cgpa && 'Grade ' + item.cgpa].filter(Boolean).join(' / ')),
  }));
  const data: Portfolio = {
    whoami: [
      { text: plain([profile.name, profile.title, profile.location].join(' / ')) },
      { text: plain(profile.bio) },
      { text: plain(profile.availability), href: '/contact' },
    ],
    skills: content.skills.map(group => ({ text: plain(group.category) + ' — ' + group.items.map(plain).join(', ') })),
    projects: projects.map(project => ({
      text: plain(project.title) + ' / ' + plain(project.category),
      href: '/project/' + encodeURIComponent(project.slug),
    })),
    experience: [
      ...timeline,
      ...content.leadership.map(item => ({ text: plain(item.role + ' / ' + item.title) })),
      { text: 'View experience and leadership', href: '/experience' },
    ],
    education: [
      { text: 'Academic and career timeline', href: '/experience' },
      ...timeline,
    ],
    achievements: [
      { text: plain(cp.solved + ' problems solved on ' + cp.platform) },
      ...cp.achievements.map(text => ({ text: plain(text) })),
    ],
    github: /^https:\/\/github\.com\//i.test(profile.github) ? [{ text: profile.github, href: profile.github }] : [],
    resume: /^(?:\/(?![\/\\])|https:\/\/)/i.test(profile.resumeUrl)
      ? [{ text: 'Download resume', href: profile.resumeUrl, download: true }] : [],
    contact: [{ text: profile.email, href: '/contact' }, { text: plain(profile.location) }],
    lab: [{ text: 'Run a local systems experiment', href: '/lab' }],
  };

  return (
    <div className="wrap page">
      <h1>Developer terminal</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">
        Explore the portfolio by typing a command or choosing one below. This simulated terminal only handles the listed commands.
      </p>
      <Console data={data}/>
    </div>
  );
}

