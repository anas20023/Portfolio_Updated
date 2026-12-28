import { getAllProjects } from './get-projects';
import { getProfile } from './get-profile';
import { getSiteContent } from './get-content';
import { markdownExcerpt, stripMarkdown } from './markdown';
import type { Evidence } from './assistant';

const clean = (value: string) => stripMarkdown(value).slice(0, 420);

// Share only the fields displayed on public pages. Future plans are not experience.
export async function portfolioEvidence() {
  const [person, content, projects] = await Promise.all([getProfile(), getSiteContent(), getAllProjects()]);
  const { skills, education, leadership, competitiveProgramming: contests } = content;
  const name = clean(person.name);
  const facts: Evidence[] = [
    { title: name, kind: 'profile', text: [person.title, person.location, person.bio].map(clean).join(' · '), href: '/' },
    { title: 'Availability and contact', kind: 'contact', text: [person.availability, person.location, person.email, person.github, person.linkedin].map(clean).join(' · '), href: '/contact' },
    { title: 'Technical skills', kind: 'skills', href: '/about',
      text: skills.map(group => clean(group.category) + ' — ' + group.items.map(clean).join(', ')).join('\n'),
      stack: skills.flatMap(group => group.items.map(clean)) },
    { title: 'Competitive programming', kind: 'achievements', href: '/experience',
      text: [clean(contests.solved) + ' problems solved on ' + clean(contests.platform), ...contests.achievements.map(clean)].join('\n') },
  ];
  for (const entry of education) {
    const title = clean(entry.degree);
    const academic = /degree|bachelor|master|diploma|(?:b|m)\.?sc\b|alim|dakhil|hsc|ssc/i.test(title) || !!entry.cgpa;
    facts.push({
      title, kind: academic ? 'education' : 'experience', href: '/experience',
      text: [clean(entry.institution), clean(entry.duration), entry.cgpa && 'CGPA ' + clean(entry.cgpa), ...entry.highlights.map(clean)].filter(Boolean).join(' · '),
    });
  }
  for (const item of leadership) {
    facts.push({ title: clean(item.title), text: clean(item.role) + ' · ' + clean(item.description), kind: 'leadership', href: '/experience' });
  }
  for (const project of projects) {
    const stack = project.techStack.map(clean);
    facts.push({
      title: clean(project.title), kind: 'projects', href: '/project/' + encodeURIComponent(project.slug),
      text: [clean(markdownExcerpt(project.summary)), stack.join(', ')].filter(Boolean).join('\n'), stack,
    });
  }
  return { name, facts: facts.filter(fact => fact.text.trim()) };
}
