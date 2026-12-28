'use client';

import type { ActivityReport } from '@/lib/dashboard/activity';
import { Report, timestamp } from './Report';

function message(state: 'unavailable' | 'unconfigured') {
  return state === 'unconfigured' ? 'Not connected.' : 'Temporarily unavailable. Try again later.';
}

function GitHub({value}: {value: Extract<ActivityReport['git'], {state: 'ready'}>['value']}) {
  const {name, count, repos, commits} = value;
  return (
    <div className="min-w-0 space-y-6 text-sm">
      <a href={'https://github.com/' + name} className="control">@{name}</a>
      {count !== undefined && <p className="text-lg font-medium">{count} public repositories</p>}
      {repos ? <>
        <div>
          <h3 className="font-semibold">Recently updated repositories</h3>
          <p className="mt-2 text-muted">{repos.stars} stars across {repos.size} public, non-fork repositories in the latest 30 results.</p>
          <ul className="mt-3 divide-y divide-border">
            {repos.recent.map(repo => <li key={repo.name} className="flex flex-wrap justify-between gap-2 py-2">
              <a className="break-all underline underline-offset-4" href={'https://github.com/' + repo.name}>{repo.name}</a>
              <span className="text-muted">{repo.language}</span>
            </li>)}
          </ul>
        </div>
        {repos.languages.length > 0 && <div>
          <h3 className="font-semibold">Primary languages in this sample</h3>
          {repos.languages.map(([language, n]) => <div key={language} className="mt-3 grid grid-cols-[7rem_1fr_2rem] items-center gap-2">
            <span className="break-words">{language}</span>
            <span className="rounded bg-default"><span style={{width: (100*n/repos.size) + '%'}} className="block h-2 rounded bg-foreground"/></span>
            <span className="text-right tabular-nums">{n}</span>
          </div>)}
        </div>}
      </> : <p>Repository data unavailable.</p>}
      <div>
        <h3 className="font-semibold">Recent public commits</h3>
        {!commits ? <p>Commit search unavailable.</p> : !commits.length ? <p>No public commits returned.</p> : (
          <ol className="divide-y divide-border">
            {commits.map(c => <li key={c.repo + c.sha} className="py-3 break-words">
              <a className="font-medium underline underline-offset-4" href={'https://github.com/' + c.repo + '/commit/' + c.sha}>{c.subject || c.sha.slice(0,7)}</a>
              <p className="mt-1 text-xs text-muted">{c.repo} · {timestamp(c.date)}</p>
            </li>)}
          </ol>
        )}
      </div>
    </div>
  );
}

export function ActivityDashboard() {
  return (
    <Report<ActivityReport> source="/api/activity" note="Public work and coding activity from connected accounts. Results refresh on demand every five minutes.">
      {({git, codeforces, wakatime, checkedAt}) => <>
        <p className="mt-3 text-xs text-muted">Checked {timestamp(checkedAt)}</p>
        <section className="chapter">
          <h2>GitHub</h2>
          {git.state === 'ready' ? <GitHub value={git.value}/> : <p>{message(git.state)}</p>}
        </section>
        <section className="chapter">
          <h2>Codeforces</h2>
          {codeforces.state === 'ready' ? <div className="space-y-2">
            <a className="underline" href={'https://codeforces.com/profile/' + codeforces.value.handle}>{codeforces.value.handle}</a>
            <p>{codeforces.value.rank ?? 'Unranked'} · Rating {codeforces.value.rating ?? 'unavailable'} · Peak {codeforces.value.maxRating ?? 'unavailable'}</p>
          </div> : <p>{message(codeforces.state)}</p>}
        </section>
        <section className="chapter">
          <h2>WakaTime</h2>
          {wakatime.state === 'ready' ? <p>{Math.floor(wakatime.value.seconds/3600)}h {Math.floor(wakatime.value.seconds/60)%60}m of coding in the last seven days.</p> : <p>{message(wakatime.state)}</p>}
        </section>
      </>}
    </Report>
  );
}
