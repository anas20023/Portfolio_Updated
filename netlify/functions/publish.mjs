// Netlify runs schedules on published deploys only, in UTC.
export const config = { schedule: '*/5 * * * *' };

export default async function publish() {
  const { CRON_SECRET: secret, NEXT_PUBLIC_SITE_URL: site } = process.env;
  if (!secret || !site) return;
  const url = new URL('/api/cron/publish', site);
  if (url.protocol !== 'https:') throw new Error('Publishing requires HTTPS');
  const result = await fetch(url, {
    method: 'POST',
    redirect: 'error',
    headers: { Authorization: 'Bearer ' + secret },
    signal: AbortSignal.timeout(20000),
  });
  if (!result.ok) throw new Error('Publish job returned ' + result.status);
}
