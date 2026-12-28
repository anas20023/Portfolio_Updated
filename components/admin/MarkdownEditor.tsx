'use client';

import { useId, useRef, useState } from 'react';
import { Bold, Italic, Heading2, List, ListOrdered, Code, Quote, Link, Strikethrough, Plus, Trash2 } from 'lucide-react';
import { Markdown } from '@/components/shared/Markdown';

type EditorProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  inline?: boolean;
  required?: boolean;
};

const tools = [
  { name: 'Bold', icon: Bold, start: '**', end: '**' },
  { name: 'Italic', icon: Italic, start: '*', end: '*' },
  { name: 'Strikethrough', icon: Strikethrough, start: '~~', end: '~~' },
  { name: 'Code', icon: Code, start: '`', end: '`' },
  { name: 'Link', icon: Link, start: '[', end: '](https://)' },
  { name: 'Heading', icon: Heading2, start: '### ', end: '' },
  { name: 'Bulleted list', icon: List, start: '- ', end: '' },
  { name: 'Numbered list', icon: ListOrdered, start: '1. ', end: '' },
  { name: 'Quote', icon: Quote, start: '> ', end: '' },
];

export function MarkdownEditor({ label, value = '', onChange, placeholder, rows, inline, required }: EditorProps) {
  const id = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  function format(start: string, end: string) {
    const el = input.current;
    if (!el) return;
    const from = el.selectionStart;
    const to = el.selectionEnd;
    const selected = value.slice(from, to) || 'text';
    const before = value.slice(0, from);
    const prefix = !end && before && !before.endsWith('\n') ? '\n' : '';
    const insertion = end ? start + selected + end : selected.split('\n').map(line => start + line).join('\n');
    onChange(before + prefix + insertion + value.slice(to));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(from + prefix.length + start.length, from + prefix.length + insertion.length - end.length);
    });
  }

  return (
    <div className="min-w-0 flex-1 space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <label htmlFor={id} className="text-xs font-medium">{label}{required && ' *'}</label>
        <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)}
          className="rounded px-2 py-1 text-xs text-muted hover:bg-default hover:text-foreground">
          {preview ? 'Write' : 'Preview'}
        </button>
      </div>
      <div className="rounded-lg border border-border bg-background focus-within:border-foreground">
        {!preview && (
          <div className="flex flex-wrap gap-0.5 border-b border-border p-1 text-muted">
            {tools.filter(tool => !inline || tool.end).map(({icon: Icon, name, start, end}) => (
              <button type="button" key={name} title={name} aria-label={name}
                onMouseDown={e => e.preventDefault()} onClick={() => format(start, end)}
                className="grid size-7 place-items-center rounded hover:bg-default hover:text-foreground">
                <Icon size={14}/>
              </button>
            ))}
          </div>
        )}
        <textarea id={id} ref={input} hidden={preview} required={required} rows={rows ?? (inline ? 1 : 4)}
          value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)}
          onInvalid={() => { setPreview(false); requestAnimationFrame(() => input.current?.focus()); }}
          className="w-full resize-y bg-transparent px-3 py-2 align-top text-base sm:text-sm" />
        {preview && <div className="max-h-96 overflow-auto p-3 text-sm">
          {value ? <Markdown inline={inline}>{value}</Markdown> : <span className="text-muted">Nothing to preview</span>}
        </div>}
      </div>
    </div>
  );
}

type ListProps = {
  label: string;
  value: string[];
  onChange: (values: string[]) => void;
  inline?: boolean;
};

export function MarkdownList({label, value, onChange, inline}: ListProps) {
  return (
    <div className="space-y-3">
      {value.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <MarkdownEditor inline={inline} rows={inline ? 1 : 2} label={label + ' ' + (index + 1)} value={item}
            onChange={text => onChange(value.map((old, i) => i === index ? text : old))} />
          <button type="button" aria-label={'Remove ' + label + ' ' + (index + 1)}
            className="control hover:text-rose-500" onClick={() => onChange(value.filter((_, i) => i !== index))}>
            <Trash2 size={15}/>
          </button>
        </div>
      ))}
      <button type="button" className="control" onClick={() => onChange([...value, ''])}>
        <Plus size={15}/>Add {label}
      </button>
    </div>
  );
}
