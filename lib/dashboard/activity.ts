import { z } from 'zod';
import { siteConfig } from '@/lib/constants';
import { snapshot } from './cache';

const username = z.string().regex(/^[a-z\d][a-z\d-]{0,38}$/i);
const handle = z.string().regex(/^[\w.-]{1,40}$/);
const count = z.number().int().nonnegative();
const repository = z.object({
  full_name: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  private: z.boolean(),
});
const repoList = z.array(repository.extend({
  language: z.string().nullable(), stargazers_count: count, fork: z.boolean(),
}));
const search = z.object({
  items: z.array(z.object({
    sha: z.string().regex(/^[\da-f]{40}$/i),
    repository,
    commit: z.object({
      message: z.string(),
      author: z.object({ date: z.string().datetime({offset:true}) }),
    }),
  })),
});
const user = z.object({ public_repos: count });
const competitor = z.object({
  status: z.literal('OK'),
  result: z.array(z.object({
    handle, rank: z.string().optional(), rating: z.number().int().optional(),
    maxRating: z.number().int().optional(),
  })).length(1),
});
const week = z.object({ data: z.object({
  total_seconds: z.number().nonnegative(), is_up_to_date: z.boolean(),
}) });

async function json<T>(url: string, schema: z.ZodType<T>, authorization?: string) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json', 'User-Agent': 'DeveloperPortfolio',
      ...(authorization && { Authorization: authorization }),
    },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
  });
  if (response.status !== 200) throw new Error('Provider unavailable');
  return schema.parse(await response.json());
}

export function publicRepos(input: unknown) {
  const repos = repoList.parse(input).filter(repo => !repo.private && !repo.fork);
  const languages = new Map<string, number>();
  for (const { language } of repos) {
    if (language) languages.set(language, (languages.get(language) ?? 0) + 1);
  }
  return {
    size: repos.length,
    stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    languages: [...languages.entries()].sort((a,b) => b[1] - a[1]).slice(0, 6),
    recent: repos.slice(0,4).map(repo => ({ name: repo.full_name, language: repo.language })),
  };
}

export function publicCommits(input: unknown) {
  return search.parse(input).items.filter(item => !item.repository.private).map(item => ({
    repo: item.repository.full_name, sha: item.sha, date: item.commit.author.date,
    subject: item.commit.message.split('\n')[0].slice(0,150),
  }));
}

async function source<T>(configured: boolean, read: () => Promise<T>) {
  if (!configured) return { state: 'unconfigured' as const };
  try {
    return { state: 'ready' as const, value: await read() };
  } catch {
    return { state: 'unavailable' as const };
  }
}

async function github(account: string) {
  const name = username.parse(account);
  const auth = process.env.GITHUB_TOKEN ? 'Bearer ' + process.env.GITHUB_TOKEN : undefined;
  const api = 'https://api.github.com';
  const [profile, repos, commits] = await Promise.all([
    json(api + '/users/' + name, user, auth).catch(() => null),
    json(api + '/users/' + name + '/repos?type=owner&sort=pushed&per_page=30', z.unknown(), auth)
      .then(publicRepos).catch(() => null),
    json(api + '/search/commits?q=author:' + name + '+is:public&sort=author-date&order=desc&per_page=5', z.unknown(), auth)
      .then(publicCommits).catch(() => null),
  ]);
  if (!profile && !repos && !commits) throw new Error('No GitHub data');
  return { name, count: profile?.public_repos, repos, commits };
}

export const getActivity = snapshot(async () => {
  const account = process.env.GITHUB_USERNAME ?? new URL(siteConfig.social.github).pathname.split('/')[1];
  const competitorName = process.env.CODEFORCES_HANDLE;
  const key = process.env.WAKATIME_API_KEY;
  const [git, codeforces, wakatime] = await Promise.all([
    source(Boolean(account), () => github(account)),
    source(Boolean(competitorName), async () => {
      const name = handle.parse(competitorName);
      const result = await json('https://codeforces.com/api/user.info?checkHistoricHandles=false&handles=' + name, competitor);
      return result.result[0];
    }),
    source(Boolean(key), async () => {
      const result = await json('https://wakatime.com/api/v1/users/current/stats/last_7_days', week,
        'Basic ' + Buffer.from(key ?? '').toString('base64'));
      if (!result.data.is_up_to_date) throw new Error('Updating');
      return { seconds: result.data.total_seconds };
    }),
  ]);
  return { git, codeforces, wakatime, checkedAt: new Date().toISOString() };
}, 5 * 60_000);
export type ActivityReport = Awaited<ReturnType<typeof getActivity>>;
