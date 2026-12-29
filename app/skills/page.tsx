import Link from 'next/link';
import {getSiteContent} from '@/lib/get-content';
import {getAllProjects} from '@/lib/get-projects';
import {stripMarkdown} from '@/lib/markdown';
import {getPublished} from '@/lib/blog';
import {studies} from '@/data/flows';
import {TechIcon} from '@/components/shared/Icon';

export const metadata={title:'Skill explorer'};
export const revalidate=60;

const key=(s:string)=>stripMarkdown(s).toLowerCase().replace(/\.js$/,'').replace(/\s/g,'');
export default async function Skills({searchParams}:{searchParams:Promise<{skill?:string}>}){
  const [{skills,education},projects,params]=await Promise.all([getSiteContent(),getAllProjects(),searchParams]);
  const all=[...new Map([...projects.flatMap(p=>p.techStack),...skills.flatMap(s=>s.items)].map(s=>[key(s),stripMarkdown(s)])).values()];
  const active=all.find(s=>s===params.skill)??all[0];
  const matches=projects.filter(p=>p.techStack.some(t=>key(t)===key(active)));
  const jobs=education.filter(e=>[e.degree,...e.highlights].some(line=>line.toLowerCase().split(/[^a-z0-9+.]+/).includes(active?.toLowerCase())));
  const published=await getPublished();
  const writing=active?published.filter(a=>a.tags.some(t=>key(t)===key(active))):[];
  return <div className="wrap page"><h1>Skill explorer</h1>
    <p className="mt-4 text-muted">Choose a technology to trace its use in the portfolio.</p>
    <div className="mt-8 grid gap-8 md:grid-cols-[2fr_3fr]">
      <nav aria-label="Technology" className="flex flex-wrap content-start gap-2">
        {all.map(name=><Link prefetch={false} key={name} href={'/skills?skill='+encodeURIComponent(name)} scroll={false} aria-current={active===name?'page':undefined} className={'control '+(active===name?'primary':'')}><TechIcon name={name}/>{name}</Link>)}
      </nav>
      <div aria-live="polite">
        <h2>{active}</h2>
        <div className="mt-4 space-y-6 border-l border-border pl-5">
          {matches.map(p=><div key={p.slug} className="relative">
            <span className="absolute top-2 -left-[25px] size-2 rounded-full bg-foreground"/>
            <Link href={'/project/'+p.slug} className="font-medium underline underline-offset-4">{stripMarkdown(p.title)}</Link>
            <p className="mt-2 text-sm text-muted">{studies[p.slug]?.decision || stripMarkdown(p.challenges[0]||p.summary).slice(0,200)}</p>
            <div className="mt-3 flex flex-wrap gap-2">{p.techStack.filter(t=>key(t)!==key(active)).map(t=><Link key={t} className="chip" href={'/skills?skill='+encodeURIComponent(all.find(a=>key(a)===key(t))??t)}>{stripMarkdown(t)}</Link>)}</div>
          </div>)}
          {jobs.map(e=><Link key={e.degree} href="/experience" className="block underline">{stripMarkdown(e.degree)} · {stripMarkdown(e.institution)}</Link>)}
          {writing.map(a=><Link key={a.slug} href={'/blog/'+a.slug}>{a.title}</Link>)}
          {!matches.length&&!jobs.length&&!writing.length&&<p className="text-muted">Listed in skills. No linked project, work entry or article yet.</p>}
        </div>
      </div>
    </div>
  </div>
}
