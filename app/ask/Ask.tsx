'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUp, ArrowUpRight, RotateCcw } from 'lucide-react';
import type { Evidence } from '@/lib/assistant';

type Turn = { question: string; facts: Evidence[]; mode?: string; error?: string };

const prompts = ['Which projects use React?', 'What teaching experience is listed?', 'What about competitive programming?', 'How can I get in touch?'];

export function Ask({ enhanced }: { enhanced: boolean }) {
  const [history, setHistory] = useState<Turn[]>([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);

  async function ask(text: string) {
    const query = text.trim();
    if (!query || busy) return;
    const prior = history.slice(-9);
    const turn: Turn = { question: query, facts: [] };
    const show = () => setHistory([...prior, { ...turn }]);
    setBusy(true);
    setQuestion('');
    show();
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'ask', question: query, previous: prior.at(-1)?.question }),
        signal: AbortSignal.timeout(22000),
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (buffer + value).split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          const { fact, mode } = JSON.parse(line);
          turn.mode = mode;
          turn.facts = [...turn.facts, fact];
          show();
        }
      }
      if (!turn.facts.length) turn.error = 'I couldn’t find that in the portfolio. Try a technology, a project or a role.';
    } catch (error) {
      turn.error = error instanceof Error && error.message === '429' ? 'Too many questions. Try again in a minute.' : 'Search interrupted. Please try again.';
      setQuestion(query);
    } finally {
      show();
      setBusy(false);
    }
  }

  return (
    <div className="wrap page">
      <div className="mx-auto max-w-3xl">
        <h1>Ask about my work</h1>
        <p className="mt-4 text-muted">Explore published portfolio excerpts with links to the original work.</p>
        <form className="mt-8 rounded-xl border border-border bg-surface p-3 shadow-xs" onSubmit={e => { e.preventDefault(); void ask(question); }}>
          <textarea aria-label="Portfolio question" rows={2} maxLength={450} required readOnly={busy} value={question}
            className="w-full resize-y rounded-md p-2" placeholder="Ask about a project, a skill or my experience…"
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void ask(question); } }}/>
          <div className="flex items-center justify-between gap-3">
            <span className="px-2 text-xs text-muted">{enhanced ? 'Gemini receives this question, the previous question and public sources. Leave out sensitive details.' : 'Local portfolio search · Gemini is not configured.'}</span>
            <button className="control primary shrink-0 disabled:opacity-50" disabled={busy || !question.trim()}>Ask <ArrowUp size={15}/></button>
          </div>
        </form>
        {!history.length && <div className="mt-5 flex flex-wrap gap-2">{prompts.map(prompt => <button key={prompt} className="control text-left" onClick={() => ask(prompt)}>{prompt}</button>)}</div>}
        <p role="status" className="mt-4 text-sm text-muted">{busy ? 'Searching the portfolio…' : history.length ? 'Latest answer first' : ''}</p>
        {history.length > 0 && <button disabled={busy} className="control mt-2" onClick={() => { setHistory([]); setQuestion(''); }}><RotateCcw size={14}/>Clear conversation</button>}
        <div aria-live="polite" className="[overflow-wrap:anywhere]">
          {[...history].reverse().map(({question, mode, error, facts}, index) => (
            <section key={history.length-index} className="mt-7 border-t border-border pt-6">
              <h2>{question}</h2>
              {mode && <p className="mt-1 text-xs text-muted">{mode}</p>}
              {error && <p className="mt-4 text-muted">{error}</p>}
              {facts.map((fact, i) => <div key={i} className="mt-5 border-l-2 border-border pl-4">
                <Link className="font-medium hover:underline" href={fact.href}>{fact.title} <ArrowUpRight size={15} className="inline"/></Link>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted">{fact.text}</p>
              </div>)}
            </section>
          ))}
        </div>
        <Link className="mt-10 inline-flex items-center gap-1 text-sm underline underline-offset-4" href="/recruiter">Compare a job description <ArrowUpRight size={15}/></Link>
      </div>
    </div>
  );
}
