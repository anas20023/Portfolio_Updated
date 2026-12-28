'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

export function timestamp(date: string) {
  return new Date(date).toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'});
}

type Props<T> = { source: string; note: string; children: (value: T) => ReactNode };

export function Report<T>({source, note, children}: Props<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(source, { signal: controller.signal, cache: 'no-store' })
      .then(response => {
        if (!response.ok) throw new Error(response.status === 429
          ? 'Please wait one minute before refreshing.'
          : 'Unable to retrieve this report.');
        return response.json();
      })
      .then(value => setData(value))
      .catch(error => {
        if (!controller.signal.aborted) setError(error.message || 'Unable to load report.');
      });
    return () => controller.abort();
  }, [source, revision]);

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm leading-relaxed text-muted">{note}</p>
        <button className="control" disabled={!data && !error}
          onClick={() => { setData(undefined); setError(''); setRevision(n => n + 1); }}>
          <RefreshCw size={15}/>Refresh
        </button>
      </div>
      {error ? <p className="mt-8" role="alert">{error}</p> : data ? children(data) : (
        <div role="status" className="mt-10 animate-pulse space-y-4 rounded-xl border border-border p-6">
          <p>Loading report…</p>
          <div className="h-4 w-3/4 rounded bg-default"/><div className="h-4 w-1/2 rounded bg-default"/>
        </div>
      )}
    </>
  );
}
