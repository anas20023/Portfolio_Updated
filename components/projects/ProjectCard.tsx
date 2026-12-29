import { Markdown } from '@/components/shared/Markdown';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { TechBadge } from '@/components/shared/Icon';
import { GithubIcon } from '@/components/shared/BrandIcons';
import type { Project } from '@/data/types';
import { markdownExcerpt, stripMarkdown } from '@/lib/markdown';

export function ProjectCard({ project, list = false, eager = false }: { project: Project; list?: boolean; eager?: boolean }) {
  const { title, slug, thumbnail, category, summary, techStack, links } = project;
  return (
    <article className={list ? 'work row-view' : 'work grid-view'}>
      <div className="preview">
        <Image src={thumbnail} loading={eager ? 'eager' : 'lazy'} alt="" fill sizes={list ? '115px' : '(min-width: 768px) 475px, 100vw'} className="object-cover object-top" />
      </div>
      <div className="work-copy">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg leading-snug font-semibold tracking-tight">
            <Link href={'/project/' + slug} className="after:absolute after:inset-0">
              <Markdown inline noLinks>{title}</Markdown> <ArrowUpRight size={16} className="inline-block text-muted" />
            </Link>
          </h3>
          <div className="relative flex">
            {links.github && <a className="work-action" aria-label={stripMarkdown(title) + ' repository'} href={links.github} target="_blank" rel="noopener noreferrer"><GithubIcon className="size-4" /></a>}
            {links.live && <a className="work-action" aria-label={stripMarkdown(title) + ' live site'} data-demo={slug} href={links.live} target="_blank" rel="noopener noreferrer"><ExternalLink size={16}/></a>}
          </div>
        </div>
        {list ? <p className="text-sm text-muted"><Markdown inline>{category}</Markdown></p> : (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted"><Markdown inline noLinks>{markdownExcerpt(summary)}</Markdown></p>
        )}
        <div className="tags mt-4 flex flex-wrap gap-1.5">
          {techStack.slice(0, 4).map(tech => <TechBadge key={tech} name={tech} />)}
          {techStack.length > 4 && <span className="chip">+{techStack.length - 4}</span>}
        </div>
      </div>
    </article>
  );
}
