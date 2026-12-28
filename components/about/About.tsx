import Link from 'next/link';
import { stripMarkdown } from '@/lib/markdown';
import { Markdown } from '@/components/shared/Markdown';
import { Icon, TechBadge } from '@/components/shared/Icon';
import Image from 'next/image';
import { MapPin } from 'lucide-react';
import type { Profile, Service, SkillGroup } from '@/data/types';

export function About({ profile, skills, services }: { profile: Profile; skills: SkillGroup[]; services: Service[] }) {
  const stats = [
    { label: 'Projects', value: profile.stats.projects },
    { label: 'GitHub repositories', value: profile.stats.githubRepos },
    { label: 'Problems solved', value: profile.stats.problemsSolved },
  ];
  return (
    <div className="wrap page">
      <h1>About me</h1>
      <div className="mt-8 grid items-start gap-8 sm:grid-cols-[10rem_1fr] sm:gap-14">
        <div>
          <Image className="aspect-square w-28 rounded-xl object-cover object-[center_25%] sm:w-full" loading="eager" src={profile.image} alt={stripMarkdown(profile.name)} width={200} height={200}/>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted"><MapPin size={15}/><Markdown inline>{profile.location}</Markdown></p>
        </div>
        <div className="max-w-2xl space-y-4 text-base leading-relaxed text-muted">
          <p className="text-xl font-medium tracking-tight text-foreground"><Markdown inline>{profile.name}</Markdown></p>
          <Markdown>{profile.about.whoIAm}</Markdown>
          <Markdown>{profile.about.whatIDo}</Markdown>
          <p className="text-sm"><Markdown inline>{profile.title}</Markdown></p>
          <dl className="grid grid-cols-3 gap-4 pt-3">
            {stats.map(({label,value}) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="text-xs sm:text-sm">{label}</dt>
                <dd className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{value.toLocaleString('en-US')}+</dd>
              </div>
            ))}
          </dl>
          <details className="text-sm">
            <summary className="cursor-pointer font-medium text-foreground">More about me</summary>
            <div className="mt-3 space-y-4">
              <Markdown>{profile.motto}</Markdown>
              <Markdown>{profile.summary}</Markdown>
              <Markdown>{profile.currentFocus}</Markdown>
              <div className="flex flex-wrap gap-2">
                {profile.techBadges.map(name => <TechBadge name={name} key={name} />)}
              </div>
              <dl className="space-y-2">
                {profile.quickFacts.map(({ label, value }, i) => (
                  <div key={i} className="flex flex-wrap gap-2">
                    <dt className="font-medium text-foreground"><Markdown inline>{label}</Markdown></dt>
                    <dd><Markdown>{value}</Markdown></dd>
                  </div>
                ))}
              </dl>
              {profile.about.interests?.map(({name, description}, i) => (
                <div key={i}>
                  <h3 className="font-medium text-foreground"><Markdown inline>{name}</Markdown></h3>
                  <Markdown>{description}</Markdown>
                </div>
              ))}
            </div>
          </details>
        </div>
      </div>
      {skills.length > 0 && <section className="chapter">
        <div><h2>Skills</h2><Link href="/skills" className="mt-3 inline-block text-sm underline underline-offset-4">Explore skill connections</Link></div>
        <div className="space-y-5">
          {skills.map(({category, icon, items}) => (
            <div key={category}>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-medium">
                <Icon name={icon} className="size-4 text-muted" />
                <Markdown inline>{category}</Markdown>
              </h3>
              <div className="flex flex-wrap gap-2">{items.map(skill => <TechBadge key={skill} name={skill} />)}</div>
            </div>
          ))}
        </div>
      </section>}
      {services.length > 0 && <section className="chapter">
        <h2>What I do</h2>
        <div className="divide-y divide-border">
          {services.map(service => (
            <div key={service.title} className="py-5 first:pt-0">
              <h3 className="flex items-center gap-2 font-medium">
                <Icon name={service.icon} className="size-4 text-muted" />
                <Markdown inline>{service.title}</Markdown>
              </h3>
              <Markdown className="mt-1 text-sm leading-relaxed text-muted">{service.description}</Markdown>
            </div>
          ))}
        </div>
      </section>}
    </div>
  );
}
