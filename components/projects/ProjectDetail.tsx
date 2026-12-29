'use client';

import { Flow } from './Flow';
import { studies } from '@/data/flows';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  CalendarDays,
  CircleDot,
  Layers,
  Rocket,
  AlertTriangle,
  Target,
} from 'lucide-react';
import { GithubIcon } from '@/components/shared/BrandIcons';
import { TechIcon } from '@/components/shared/Icon';
import type { Project } from '@/data/types';
import { Tag } from '@/components/shared/Tag';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { Reveal } from '@/components/layout/Section';
import { Markdown } from '@/components/shared/Markdown';
import { stripMarkdown } from '@/lib/markdown';

export function ProjectDetail({
  project,
  related,
}: {
  project: Project;
  related: Project[];
}) {
  const study = studies[project.slug];
  return (
    <article className="pt-3">
      {/* Hero */}
      <section className="relative overflow-hidden py-12 sm:py-16">

        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <Link
            href="/project"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All projects
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              <div className="flex flex-wrap gap-2">
                <Tag className="bg-default text-foreground">
                  <Markdown inline>{project.category}</Markdown>
                </Tag>
                {project.featured && (
                  <Tag className="bg-accent text-accent-foreground">
                    Featured
                  </Tag>
                )}
              </div>
              <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
                <Markdown inline>{project.title}</Markdown>
              </h1>

              <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-surface p-4">
                  <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted">
                    <CalendarDays className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    Timeline
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-foreground">
                    <Markdown inline>{project.timeline}</Markdown>
                  </dd>
                </div>
                <div className="rounded-xl border border-border bg-surface p-4">
                  <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted">
                    <CircleDot className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    Status
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-foreground">
                    {project.status}
                  </dd>
                </div>
                <div className="col-span-2 rounded-xl border border-border bg-surface p-4 sm:col-span-1">
                  <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted">
                    <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    Stack
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-foreground">
                    {project.techStack.length} technologies
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                {project.links.live && (
                  <a
                    data-demo={project.slug} href={project.links.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-all hover:bg-accent/90 shadow-xs"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Live Demo
                  </a>
                )}
                {project.links.github && (
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground transition-all hover:border-accent/50 hover:text-accent"
                  >
                    <GithubIcon className="h-4 w-4" aria-hidden="true" />
                    GitHub
                  </a>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
              className="relative"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-surface">
                <Image
                  src={project.coverImage}
                  alt={stripMarkdown(project.title)}
                  fill
                  priority
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover"
                  style={{ objectFit: 'cover', objectPosition: 'center' }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="py-16">
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <Reveal>
            <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/15 text-accent ring-1 ring-accent/25">
                  <Target className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Overview
                </h2>
              </div>
              <Markdown className="mt-4 min-w-0 max-w-full leading-relaxed text-muted">{project.summary}</Markdown>
            </div>
          </Reveal>
        </div>
      </section>

      {study && <section className="wrap border-t border-border py-10">
        <h2 className="text-2xl font-semibold tracking-tight">System walkthrough</h2>
        <p className="mt-4">{study.problem}</p>
        <p className="mt-2 text-muted">{study.decision}</p>
        <Flow steps={study.steps}/>
        <h3 className="font-semibold">Engineering considerations</h3>
        <p className="mt-2 text-muted">{study.consideration}</p>
      </section>}

      {/* Technologies */}
      {project.techStack.length > 0 && (<section className="py-16">
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <Reveal>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Technologies
            </h2>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="mt-6 flex flex-wrap gap-2">
              {project.techStack.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:border-accent/40 hover:text-foreground"
                >
                  <TechIcon name={stripMarkdown(t)} className="h-4 w-4 shrink-0 text-accent" />
                  <Markdown inline>{t}</Markdown>
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>)}

      {/* Gallery */}
      {project.gallery.length > 0 && (<section className="py-16">
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <Reveal>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Gallery
            </h2>
          </Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {project.gallery.map((src, i) => (
              <Reveal key={src + i} delay={i * 0.05}>
                <div className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-surface">
                  <Image
                    src={src}
                    alt={`${stripMarkdown(project.title)} screenshot ${i + 1}`}
                    fill
                    sizes="(min-width: 1024px) 380px, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    style={{ objectFit: 'cover', objectPosition: 'center' }}
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>)}

      {/* Challenges */}
      {project.challenges.length > 0 && (<section className="py-16">
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <Reveal>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/15 text-accent ring-1 ring-accent/25">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Challenges
              </h2>
            </div>
          </Reveal>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {project.challenges.map((c, i) => (
              <Reveal key={c} delay={i * 0.05}>
                <div className="h-full rounded-2xl border border-border bg-surface p-6">
                  <span className="font-mono text-xs text-accent">
                    0{i + 1}
                  </span>
                  <Markdown className="mt-3 text-sm leading-relaxed text-muted">{c}</Markdown>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>)}

      {/* Future Improvements */}
      {project.futurePlans.length > 0 && (<section className="py-16">
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <Reveal>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/15 text-accent ring-1 ring-accent/25">
                <Rocket className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Future Improvements
              </h2>
            </div>
          </Reveal>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {project.futurePlans.map((f, i) => (
              <Reveal key={f} delay={i * 0.05}>
                <div className="h-full rounded-2xl border border-border bg-surface p-6">
                  <ArrowUpRight className="h-5 w-5 text-accent" aria-hidden="true" />
                  <Markdown className="mt-3 text-sm leading-relaxed text-muted">{f}</Markdown>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>)}

      {/* Related */}
      {related.length > 0 && (
        <section className="py-16">
          <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
            <Reveal>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                More projects
              </h2>
            </Reveal>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProjectCard key={p.slug} project={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
