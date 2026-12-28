import { stripMarkdown } from '@/lib/markdown';
import { Markdown } from '@/components/shared/Markdown';
import Image from 'next/image';
import Link from 'next/link';
import { Download, Mail, MapPin } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/shared/BrandIcons';
import type { Profile } from '@/data/types';

export function Hero({ profile }: { profile: Profile }) {
  return (
    <section className="intro">
      <div className="intro-copy">
        {profile.availability && (
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium shadow-xs">
            <span className="size-2 rounded-full bg-emerald-500" /><Markdown inline>{profile.availability}</Markdown>
          </div>
        )}
        <h1><Markdown inline>{profile.name}</Markdown></h1>
        <p className="text-xl font-medium tracking-tight sm:text-2xl"><Markdown inline>{profile.headline || profile.title}</Markdown></p>
        <Markdown className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-[17px]">{profile.bio}</Markdown>
        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <Link className="control primary" href="/contact"><Mail size={16}/>Get in touch</Link>
          <a className="control" href={profile.resumeUrl} download><Download size={16}/>Resume</a>
          <span className="mx-1 hidden h-5 border-l border-border sm:block"/>
          <a className="control" aria-label="GitHub" href={profile.github}><GithubIcon className="size-[17px]"/></a>
          <a className="control" aria-label="LinkedIn" href={profile.linkedin}><LinkedinIcon className="size-[17px]"/></a>
        </div>
      </div>
      <figure className="portrait">
        <div className="photo">
          <Image src={profile.image} alt={stripMarkdown(profile.name)} priority fill sizes="(max-width: 700px) 88px, 270px" className="object-cover object-[center_25%]" />
        </div>
        <figcaption className="mt-4 flex items-center justify-center gap-1.5 text-sm text-muted">
          <MapPin size={14}/><Markdown inline>{profile.location}</Markdown>
        </figcaption>
      </figure>
    </section>
  );
}
