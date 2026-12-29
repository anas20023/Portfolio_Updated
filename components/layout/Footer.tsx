import Link from 'next/link';
import { ArrowUp, ArrowUpRight, Download, Rss, MapPin } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/shared/BrandIcons';
import { Markdown } from '@/components/shared/Markdown';
import { PrivacyControls } from '@/components/PrivacyControls';
import type { Profile } from '@/data/types';

export type FooterInfo = Pick<Profile, 'availability'|'email'|'github'|'linkedin'|'location'|'title'>;

const groups = {
  Portfolio: [['Projects','/project'],['About','/about'],['Experience','/experience'],['Skills','/skills'],['Contact','/contact']],
  Explore: [['Blog','/blog'],['Resources','/resources'],['Developer tools','/tools'],['Engineering lab','/lab'],['Terminal','/terminal']],
  Insights: [['Ask Anas','/ask'],['Recruiter mode','/recruiter'],['Activity','/activity'],['Project health','/status'],['All features','/explore']],
};
const link = 'text-muted transition-colors hover:text-foreground';

export function Footer({name,resumeUrl,info}:{name:string;resumeUrl:string;info:FooterInfo}) {
  return <footer className="border-t border-border bg-surface/50 text-sm">
    <div className="wrap">
      <div className="flex flex-wrap items-center justify-between gap-5 border-b border-border py-8">
        <div>
          {info.availability && <div className="mb-2 flex items-center gap-2 text-xs text-muted">
            <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10"/>
            <Markdown inline>{info.availability}</Markdown>
          </div>}
          <a href={'mailto:'+info.email} className="break-all text-lg font-semibold tracking-tight hover:underline sm:text-2xl">{info.email}</a>
        </div>
        <Link href="/contact" className="control primary">Get in touch <ArrowUpRight size={17}/></Link>
      </div>
      <div className="grid grid-cols-2 gap-y-8 py-10 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-full lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-3 text-lg font-semibold tracking-tight">
            <svg width="30" viewBox="0 0 36 30" fill="currentColor" aria-hidden="true"><path d="M0 28 14 2h7L7 28zm11 0L23 6l13 22h-8l-5-9-5 9Z"/></svg>
            <Markdown inline noLinks>{name}</Markdown>
          </Link>
          <div className="mt-3 text-muted"><Markdown inline>{info.title}</Markdown></div>
          <div className="mt-1 flex items-center gap-1 text-muted"><MapPin size={14}/><Markdown inline>{info.location}</Markdown></div>
          <div className="mt-5 flex flex-wrap gap-2">
            {info.github&&<a href={info.github} aria-label="GitHub" className="control"><GithubIcon className="size-4"/></a>}
            {info.linkedin&&<a href={info.linkedin} aria-label="LinkedIn" className="control"><LinkedinIcon className="size-4"/></a>}
            <a className="control" aria-label="RSS feed" href="/rss.xml"><Rss size={16}/></a>
            {resumeUrl&&<a className="control" href={resumeUrl} download><Download size={15}/>Résumé</a>}
          </div>
        </div>
        {Object.entries(groups).map(([title,items])=><nav key={title} aria-label={'Footer '+title}>
          <div className="mb-3 font-medium">{title}</div>
          {items.map(([label,href])=><Link key={href} href={href} prefetch={false} className={'block w-fit py-1.5 '+link}>{label}</Link>)}
        </nav>)}
        <nav className="flex flex-col items-start gap-3 sm:hidden" aria-label="Site policies">
          <div className="mb-1 font-medium">Site</div>
          <Link href="/privacy" className={link}>Privacy</Link>
          <PrivacyControls/>
          <Link href="/affiliate-disclosure" className={link}>Affiliate disclosure</Link>
        </nav>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4 border-t border-border py-6 text-xs text-muted">
        <span className="mr-auto">© {new Date().getFullYear()} <Markdown inline noLinks>{name}</Markdown></span>
        <div className="hidden gap-5 sm:flex">
        <Link href="/privacy" className={link}>Privacy</Link>
        <PrivacyControls/>
        <Link href="/affiliate-disclosure" className={link}>Affiliate disclosure</Link>
        </div>
        <a href="#top" className={'flex items-center gap-1 '+link}>Back to top <ArrowUp size={14}/></a>
      </div>
    </div>
  </footer>;
}
