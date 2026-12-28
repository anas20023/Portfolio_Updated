'use client';

import Link from 'next/link';
import { Activity } from 'lucide-react';
import type { StatusReport } from '@/lib/dashboard/status';
import { Report, timestamp } from './Report';

function healthy({status}: {status: number | null}) {
  return status !== null && status >= 200 && status < 300;
}

export function StatusDashboard() {
  return (
    <Report<StatusReport> source="/api/status" note="Server checks run on demand, at most once a minute per instance. The history counts successful samples, not continuous uptime.">
      {({invalid, services}) => services.length === 0 ? (
        <section className="chapter">
          <h2 className="flex items-center gap-2"><Activity size={22}/>Monitoring</h2>
          <div className="space-y-4">
            <p>{invalid ? 'Monitoring is unavailable. The service configuration needs attention.' : 'No health endpoints are configured yet.'}</p>
            <Link className="control" href="/project">Explore projects</Link>
          </div>
        </section>
      ) : services.map(({ name, samples }) => {
        const current = samples[samples.length - 1];
        return (
          <section key={name} className="chapter">
            <div className="min-w-0 break-words">
              <h2>{name}</h2>
              <p className="mt-2 text-sm font-medium">
                {healthy(current) ? 'Available' : current.status ? 'Unhealthy' : 'Check unavailable'}
                {current.status && ' · HTTP ' + current.status}
              </p>
            </div>
            <div className="min-w-0 space-y-4 text-sm">
              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div><dt className="text-muted">Response</dt><dd>{current.elapsed === null ? 'Unavailable' : current.elapsed + ' ms'}</dd></div>
                <div><dt className="text-muted">Deployment</dt><dd>{current.deployment ?? 'Not reported'}</dd></div>
                <div><dt className="text-muted">Last check</dt><dd>{timestamp(current.time)}</dd></div>
              </dl>
              <div className="flex gap-1" aria-hidden="true">
                {samples.map(s => <span key={s.time} className={'h-6 max-w-6 flex-1 rounded-sm ' + (healthy(s) ? 'bg-emerald-600' : s.status ? 'bg-rose-500' : 'bg-muted')}/>)}
              </div>
              <details>
                <summary className="cursor-pointer font-medium">{samples.filter(healthy).length} of {samples.length} checks passed</summary>
                <ul className="mt-2 divide-y divide-border">
                  {samples.slice().reverse().map(s => <li key={s.time} className="flex flex-wrap justify-between gap-2 py-2">
                    <time dateTime={s.time}>{timestamp(s.time)}</time>
                    <span>{s.status ? 'HTTP ' + s.status + ' · ' + s.elapsed + ' ms' : 'Unavailable'}</span>
                  </li>)}
                </ul>
              </details>
            </div>
          </section>
        );
      })}
    </Report>
  );
}
