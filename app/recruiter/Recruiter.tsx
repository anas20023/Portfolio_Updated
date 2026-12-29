'use client';
import {track} from '@/lib/analytics';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { compareRole, type Evidence } from '@/lib/assistant';

export function Recruiter({ facts, name, enhanced }: { facts: Evidence[]; name: string; enhanced: boolean }) {
  const [job, setJob] = useState('');
  const [ai, setAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<ReturnType<typeof compareRole>>();
  const [note, setNote] = useState('');

  async function compare() {
    if (busy || !job.trim()) return;
    setBusy(true);
    let terms: string[] = [];
    if (ai) {
      try {
        const res = await fetch('/api/assistant', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'requirements', job }), signal: AbortSignal.timeout(18000),
        });
        if (res.ok) terms = (await res.json()).terms;
      } catch { /* Keep the comparison local if the provider times out. */ }
    }
    setNote(ai ? terms.length ? 'Includes requirements extracted by Gemini.' : 'Gemini unavailable or no terms found. Showing local matches.' : 'Compared in your browser.');
    setReport(compareRole(facts, job, terms));
    track('recruiter_mode_used');
    setBusy(false);
  }

  return (
    <div className="wrap page">
      <h1>Recruiter view</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">Compare a role with {name}’s published work. Check the linked evidence before drawing conclusions about proficiency or tenure.</p>
      <form className="mt-8" onSubmit={event => { event.preventDefault(); void compare(); }}>
        <label htmlFor="description" className="font-medium">Job description</label>
        <textarea id="description" className="mt-2 w-full rounded-xl border border-border bg-surface p-4" required maxLength={8000} rows={6}
          placeholder="Paste the role, required skills and responsibilities…" readOnly={busy} value={job}
          onChange={e => { setJob(e.target.value); setReport(undefined); }}/>
        <p className="mt-2 text-sm text-muted">Local matching checks known technology names and role keywords. It may miss requirements or include optional skills.</p>
        {enhanced && <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={ai} disabled={busy} onChange={e => { setAi(e.target.checked); setReport(undefined); }}/>Send this job description to Gemini to extract additional requirements. Remove confidential information first.</label>}
        <div className="mt-4 flex gap-2">
          <button disabled={busy || !job.trim()} className="control primary disabled:opacity-50">{busy ? 'Comparing…' : 'Compare requirements'}</button>
          <button type="button" className="control" disabled={busy} onClick={() => { setJob(''); setReport(undefined); }}>Clear</button>
        </div>
      </form>
      <p role="status" className="mt-4 text-sm text-muted">{report && note}</p>
      {report && <div className="[overflow-wrap:anywhere]">
        <section className="chapter">
          <h2>Candidate summary</h2>
          <p>{report.matched.length ? name + ' has portfolio evidence for ' + report.matched.join(', ') + '.' : 'No matching qualifications surfaced. Try listing specific technologies or verify the role directly.'}
            {report.gaps.length > 0 && ' Confirm ' + report.gaps.join(', ') + ' directly with the candidate.'}</p>
        </section>
        {report.gaps.length > 0 && <section className="chapter">
          <h2>Needs verification</h2>
          <div><p className="mb-3 text-sm text-muted">These requirements are unconfirmed by this comparison.</p>
            <div className="flex flex-wrap gap-2">{report.gaps.map(term => <span className="chip" key={term}>{term}</span>)}</div>
          </div>
        </section>}
        {report.evidence.length > 0 && <section className="chapter">
          <h2>Supporting evidence</h2>
          <div className="min-w-0 space-y-6">{report.evidence.map(({fact, matched}, i) => <article key={i}>
            <Link href={fact.href} className="font-medium hover:underline">{fact.title} <ArrowUpRight size={15} className="inline"/></Link>
            <div className="mt-2 flex flex-wrap gap-2">{matched.map(term => <span className="chip" key={term}>{term}</span>)}</div>
            <p className="mt-2 text-sm leading-relaxed text-muted">{fact.text}</p>
          </article>)}</div>
        </section>}
        <Link href="/contact" className="control mt-8">Contact {name}</Link>
      </div>}
    </div>
  );
}
