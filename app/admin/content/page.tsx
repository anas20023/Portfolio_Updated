'use client';

import { useEffect, useRef, useState } from 'react';
import { Code2, GraduationCap, Layers, Loader2, Plus, Save, Sparkles, Trash2, Users2 } from 'lucide-react';
import { MarkdownEditor, MarkdownList } from '@/components/admin/MarkdownEditor';
import { Icon, iconNames } from '@/components/shared/Icon';
import type { SiteContentData } from '@/lib/get-content';

type Section = keyof SiteContentData;
type Row = Record<string, string | string[]>;
type Field = [key: string, label: string, kind?: 'text' | 'icon' | 'list' | 'tags' | 'optional'];
type SectionConfig = {
  key: Section;
  label: string;
  icon: typeof Layers;
  add?: string;
  fields: Field[];
};

const sections: SectionConfig[] = [
  {
    key: 'skills', label: 'Skills', icon: Layers, add: 'Add category',
    fields: [['category', 'Category'], ['icon', 'Category icon', 'icon'], ['items', 'skill', 'tags']],
  },
  {
    key: 'services', label: 'Services', icon: Sparkles, add: 'Add service',
    fields: [['title', 'Service title'], ['icon', 'Service icon', 'icon'], ['description', 'Description', 'text']],
  },
  {
    key: 'education', label: 'Education & career', icon: GraduationCap, add: 'Add entry',
    fields: [
      ['institution', 'Institution or company'], ['degree', 'Degree or position'],
      ['duration', 'Duration'], ['cgpa', 'Grade (optional)', 'optional'], ['highlights', 'highlight', 'list'],
    ],
  },
  {
    key: 'leadership', label: 'Leadership', icon: Users2, add: 'Add role',
    fields: [['title', 'Organization or event'], ['role', 'Role'], ['description', 'Responsibilities', 'text']],
  },
  {
    key: 'competitiveProgramming', label: 'Competitive programming', icon: Code2,
    fields: [['platform', 'Platform'], ['solved', 'Problems solved'], ['achievements', 'achievement', 'list']],
  },
];

function SectionEditor({ section, initial }: { section: SectionConfig; initial: SiteContentData[Section] }) {
  const { key, label, fields, add } = section;
  const [rows, setRows] = useState<Row[]>(() => Array.isArray(initial) ? initial : [initial]);
  const [status, setStatus] = useState<'idle' | 'editing' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState('');
  const form = useRef<HTMLFormElement>(null);

  function change(next: Row[]) {
    setRows(next);
    setStatus('editing');
    setError('');
  }

  function addRow() {
    const row: Row = {};
    for (const [name, , kind] of fields) {
      if (kind === 'icon') row[name] = key === 'services' ? 'Rocket' : 'Code2';
      else row[name] = kind === 'list' || kind === 'tags' ? [] : '';
    }
    const prepend = key === 'education';
    change(prepend ? [row, ...rows] : [...rows, row]);
    requestAnimationFrame(() => {
      const editors = form.current?.querySelectorAll('article');
      editors?.[prepend ? 0 : rows.length]?.querySelector('textarea')?.focus();
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setStatus('saving');
    setError('');
    try {
      const response = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section: key, data: add ? rows : rows[0] }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Unable to save changes.');
      const saved = result.content[key];
      setRows(add ? saved : [saved]);
      setStatus('saved');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save changes.');
      setStatus('editing');
    }
  }

  return (
    <form onSubmit={save} ref={form}>
      <fieldset disabled={status === 'saving'} className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">{label}</h3>
          {add && <button type="button" onClick={addRow} className="control"><Plus size={15}/>{add}</button>}
        </div>
        {rows.length === 0 && <p className="py-6 text-sm text-muted">No entries. An empty section stays hidden on the site.</p>}
        {rows.map((row, index) => (
          <article key={index} className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            {add && <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-muted">{label} {index + 1}</span>
              <button type="button" className="control hover:text-rose-500" aria-label={'Remove ' + label + ' ' + (index + 1)}
                onClick={() => change(rows.filter((_, i) => i !== index))}><Trash2 size={15}/></button>
            </div>}
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map(([name, title, kind]) => {
                const update = (value: string | string[]) =>
                  change(rows.map((previous, i) => i === index ? { ...previous, [name]: value } : previous));
                const value = row[name];
                if (kind === 'tags' || kind === 'list') {
                  return (
                    <div key={name} className="min-w-0 sm:col-span-2">
                      <MarkdownList label={title} inline={kind === 'tags'} value={Array.isArray(value) ? value : []} onChange={update}/>
                    </div>
                  );
                }
                const text = typeof value === 'string' ? value : '';
                if (kind === 'icon') {
                  return (
                    <label key={name} className="flex flex-col gap-2 text-xs font-medium">
                      {title}
                      <span className="flex items-center gap-3">
                        <Icon name={text} className="size-5 shrink-0" />
                        <input list="content-icons" required className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-sm"
                          value={text} onChange={event => update(event.target.value)} />
                      </span>
                    </label>
                  );
                }
                return (
                  <div key={name} className={kind === 'text' ? 'min-w-0 sm:col-span-2' : 'min-w-0'}>
                    <MarkdownEditor label={title} value={text} inline={kind !== 'text'} required={kind !== 'optional'} onChange={update}/>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
        <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-border bg-background py-4">
          <button className="control primary" type="submit" disabled={status === 'saving'}>
            {status === 'saving' ? <Loader2 className="animate-spin" size={16}/> : <Save size={16}/>}
            Save {label.toLowerCase()}
          </button>
          <span role="status" className="text-xs text-muted">
            {status === 'saved' ? 'Changes saved' : status === 'editing' ? 'Unsaved changes' : ''}
          </span>
          {error && <span role="alert" className="text-sm text-rose-500">{error}</span>}
        </div>
      </fieldset>
    </form>
  );
}

export default function AdminContentPage() {
  const [active, setActive] = useState<Section>('skills');
  const [content, setContent] = useState<SiteContentData>();
  const [error, setError] = useState('');

  useEffect(() => {
    const request = new AbortController();
    fetch('/api/admin/content', { signal: request.signal, cache: 'no-store' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok || !data.content) throw new Error(data.error || 'Unable to load content.');
        setContent(data.content);
      })
      .catch(err => { if (!request.signal.aborted) setError(err.message); });
    return () => request.abort();
  }, []);

  if (error) return <div role="alert">{error} <button type="button" className="control" onClick={() => window.location.reload()}>Retry</button></div>;
  if (!content) return <p role="status">Loading content...</p>;
  return (
    <div className="max-w-5xl space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">Content &amp; skills</h2>
      <p className="text-sm text-muted">Write in Markdown and preview each field. Save each section separately.</p>
      <datalist id="content-icons">{iconNames.map(name => <option key={name} value={name}/>)}</datalist>
      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        {sections.map(({key, label, icon: Symbol}) => (
          <button key={key} type="button" aria-pressed={active === key} onClick={() => setActive(key)}
            className={active === key ? 'control primary' : 'control'}>
            <Symbol size={16}/>{label}
          </button>
        ))}
      </div>
      {sections.map(section => (
        <div key={section.key} hidden={active !== section.key}>
          <SectionEditor section={section} initial={content[section.key]}/>
        </div>
      ))}
    </div>
  );
}
