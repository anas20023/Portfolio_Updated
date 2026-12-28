'use client';

import { stripMarkdown } from '@/lib/markdown';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, LayoutGrid, List, Search } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Project } from '@/data/types';
import { ProjectCard } from './ProjectCard';

export function ProjectBrowser({ projects, featured = false }: { projects: Project[]; featured?: boolean }) {
  const [query, setQuery] = useState('');
  const [list, setList] = useState(false);
  const reduced = useReducedMotion();
  const matches = projects.filter(p =>
    [p.title, p.category, ...p.techStack].map(stripMarkdown).join(' ').toLowerCase().includes(query.trim().toLowerCase())
  );
  return (
    <section className={featured ? 'border-t border-border pt-9 pb-16' : 'mt-7'}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {featured ? <h2 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Selected projects</h2> : (
          <label className="flex w-full max-w-md items-center gap-2 rounded-lg border border-border px-3 shadow-xs focus-within:border-foreground">
            <Search size={17} className="text-muted"/>
            <input type="search" aria-label="Search projects" placeholder="Search by project or technology" value={query}
              onChange={e => setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent py-2 md:text-sm" />
          </label>
        )}
        <div className="flex items-center gap-3">
          {!featured && <span role="status" className="text-sm text-muted">{matches.length} of {projects.length} projects</span>}
          <div role="group" aria-label="Project layout" className="flex rounded-lg border border-border bg-default p-0.5">
            <button className="view-button" aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid size={16}/></button>
            <button className="view-button" aria-label="List view" aria-pressed={list} onClick={() => setList(true)}><List size={17}/></button>
          </div>
          {featured && <Link className="control hidden sm:inline-flex" href="/project">View all <ArrowRight size={15}/></Link>}
        </div>
      </div>
      <div className="overflow-x-clip -mx-3 px-3">
      <div className={list ? 'grid gap-3' : 'grid gap-6 md:grid-cols-2'}>
        {matches.map((project,index) => (
          <motion.div key={project.slug} layout={!reduced} transition={{duration:.26, ease:'easeOut'}}
            className="work-entry min-w-0" style={{animationDelay: Math.min(index,4)*55 + 'ms'}}>
            <ProjectCard project={project} list={list} eager={index === 0} />
          </motion.div>
        ))}
      </div>
      </div>
      {featured && <Link className="control mt-5 w-full sm:hidden" href="/project">View all projects <ArrowRight size={15}/></Link>}
      {!matches.length && <p className="py-12 text-center text-muted">No projects found. {query && <button className="underline" onClick={() => setQuery('')}>Clear search</button>}</p>}
    </section>
  );
}
