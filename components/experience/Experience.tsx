import { Markdown } from '@/components/shared/Markdown';
import type { EducationItem, LeadershipItem, CompetitiveProgramming } from '@/data/types';

type ExperienceProps = {
  education: EducationItem[];
  competitiveProgramming: CompetitiveProgramming;
  leadership: LeadershipItem[];
};

export function Experience({ education, leadership, competitiveProgramming }: ExperienceProps) {
  return (
    <div className="wrap page">
      <h1>Experience</h1>
      {education.length > 0 && <section className="chapter">
        <h2>Work and education</h2>
        <ol>
          {education.map(item => (
            <li key={item.degree + item.duration} className="relative ml-1 border-l border-border pb-8 pl-6 last:border-transparent last:pb-0">
              <span className="absolute top-1.5 -left-[5px] size-[9px] rounded-full bg-foreground ring-4 ring-background" />
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-lg font-semibold tracking-tight"><Markdown inline>{item.degree}</Markdown></h3>
                <span className="text-sm text-muted tabular-nums"><Markdown inline>{item.duration}</Markdown></span>
              </div>
              <p className="mt-1 text-sm"><Markdown inline>{item.institution}</Markdown></p>
              {item.cgpa && <span className="chip mt-2">CGPA <Markdown inline>{item.cgpa}</Markdown></span>}
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted">
                {item.highlights.map(text => <li key={text}><Markdown>{text}</Markdown></li>)}
              </ul>
            </li>
          ))}
        </ol>
      </section>}
      <section className="chapter">
        <h2>Competitive programming</h2>
        <div>
          <h3 className="font-medium"><Markdown inline>{competitiveProgramming.solved}</Markdown> problems solved on <Markdown inline>{competitiveProgramming.platform}</Markdown></h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {competitiveProgramming.achievements.map(text => <li key={text}><Markdown>{text}</Markdown></li>)}
          </ul>
        </div>
      </section>
      {leadership.length > 0 && <section className="chapter">
        <h2>Leadership</h2>
        <div className="divide-y divide-border">
          {leadership.map(item => (
            <div key={item.title + item.role} className="py-5 first:pt-0">
              <h3 className="font-semibold"><Markdown inline>{item.title}</Markdown></h3>
              <p className="mt-1 text-sm"><Markdown inline>{item.role}</Markdown></p>
              <Markdown className="mt-2 text-sm leading-relaxed text-muted">{item.description}</Markdown>
            </div>
          ))}
        </div>
      </section>}
    </div>
  );
}
