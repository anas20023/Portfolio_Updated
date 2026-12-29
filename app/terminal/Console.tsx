'use client';
import {track} from '@/lib/analytics';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Terminal } from 'lucide-react';
import { useTheme } from 'next-themes';
import { commands, completions, parseCommand, type Output, type Portfolio } from '@/lib/terminal';

type Entry = { id: number; input: string; lines: Output[] };

export function Console({ data }: { data: Portfolio }) {
  const { setTheme, resolvedTheme } = useTheme();
  const [entries, setEntries] = useState<Entry[]>([{ id: 0, input: 'whoami', lines: data.whoami }]);
  const [history, setHistory] = useState<string[]>([]);
  const [position, setPosition] = useState(0);
  const [input, setInput] = useState('');
  const draft = useRef('');
  const nextId = useRef(1);
  const field = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const matches = completions(input);

  useEffect(() => {
    const el = log.current;
    if (el && el.lastElementChild instanceof HTMLElement) el.scrollTop = el.lastElementChild.offsetTop;
  }, [entries]);

  function run(value: string) {
    const line = value.trim();
    if (!line) return;
    const action = parseCommand(line);
    if(action) track('developer_tool_used','terminal');
    setHistory(previous => [line, ...previous].slice(0, 50));
    setPosition(0);
    setInput('');
    field.current?.focus();
    if (action?.command === 'clear') {
      setEntries([]);
      return;
    }
    let lines: Output[];
    if (!action) lines = [{ text: 'Unknown command. Type help to see available commands.' }];
    else if (action.command === 'help') {
      lines = [
        { text: commands.join('   ') },
        { text: 'Use theme light, theme dark or theme system. Use clear to empty the display.' },
      ];
    } else if (action.command === 'theme') {
      const theme = action.theme ?? (resolvedTheme === 'dark' ? 'light' : 'dark');
      setTheme(theme);
      lines = [{ text: 'Theme set to ' + theme + '.' }];
    } else {
      lines = data[action.command];
    }
    const entry = { id: nextId.current++, input: line, lines: lines.length ? lines : [{ text: 'No public information available.' }] };
    setEntries(previous => [...previous.slice(-19), entry]);
  }

  return (
    <>
      <div className="mt-8 overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex items-center gap-2 border-b border-border bg-surface-raised px-5 py-3 font-mono text-sm">
          <Terminal size={17} aria-hidden="true"/>portfolio
          <span className="ml-auto text-xs text-muted">Local session</span>
        </div>
        <div ref={log} role="log" aria-label="Command output" tabIndex={0}
          className="relative h-72 space-y-6 overflow-y-auto p-5 font-mono text-sm leading-6 wrap-anywhere focus-visible:-outline-offset-4">
          {entries.map(entry => (
            <div key={entry.id}>
              <div className="mb-2 font-semibold"><span aria-hidden="true" className="text-muted">$ </span>{entry.input}</div>
              {entry.lines.map((line, index) => (
                <p key={index} className="text-muted">
                  {line.href ? <a className="text-foreground underline underline-offset-4" href={line.href} download={line.download}>{line.text}</a> : line.text}
                </p>
              ))}
            </div>
          ))}
          {!entries.length && <p className="text-muted">Display cleared. Type help to begin.</p>}
        </div>
        <form className="flex items-center gap-3 border-t border-border p-3 sm:pl-5" onSubmit={e => { e.preventDefault(); run(input); }}>
          <span aria-hidden="true" className="font-mono">$</span>
          <input ref={field} aria-label="Command" aria-describedby="command-guide" maxLength={80}
            autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="Type help" value={input}
            className="min-w-0 flex-1 rounded px-1 py-2 font-mono"
            onChange={e => { setInput(e.target.value); setPosition(0); }}
            onKeyDown={e => {
              if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                if (!position) draft.current = input;
                const next = Math.max(0, Math.min(history.length, position + (e.key === 'ArrowUp' ? 1 : -1)));
                setPosition(next);
                setInput(next ? history[next - 1] : draft.current);
              } else if (e.key === 'Tab' && !e.shiftKey && matches.length === 1 && matches[0] !== input) {
                e.preventDefault();
                setInput(matches[0]);
                setPosition(0);
              } else if (e.key === 'Escape') {
                setPosition(0);
                setInput('');
              }
            }}/>
          <button className="control primary min-h-11" type="submit">Run <ArrowRight size={15} aria-hidden="true"/></button>
        </form>
      </div>
      <p id="command-guide" className="mt-4 text-sm leading-relaxed text-muted">
        Up and Down recall commands. Tab completes a single match. Enter runs it. Escape clears the input.
      </p>
      <div role="group" aria-label="Run a command" className="mt-4 flex flex-wrap gap-2">
        {matches.map(command => (
          <button key={command} className="control min-h-11 font-mono" onClick={() => run(command)}>{command}</button>
        ))}
        {!matches.length && <button className="control min-h-11" onClick={() => run('help')}>Show commands</button>}
      </div>
    </>
  );
}

