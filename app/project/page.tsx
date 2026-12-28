import { getAllProjects } from '@/lib/get-projects';
import { ProjectBrowser } from '@/components/projects/ProjectBrowser';

export const metadata = { title: 'Projects' };
export const revalidate = 60;

export default async function ProjectsPage() {
  return (
    <div className="wrap page">
      <h1>Projects</h1>
      <ProjectBrowser projects={await getAllProjects()} />
    </div>
  );
}
