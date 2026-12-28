import { Resolver } from 'node:dns/promises';
import { request } from 'node:https';
import { BlockList, isIPv4, isIP } from 'node:net';
import { z } from 'zod';
import { snapshot } from './cache';

const reserved = new BlockList();
for (const subnet of [
  '0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8',
  '169.254.0.0/16', '172.16.0.0/12', '192.0.0.0/24', '192.0.2.0/24',
  '192.88.99.0/24', '192.168.0.0/16', '198.18.0.0/15', '198.51.100.0/24',
  '203.0.113.0/24', '224.0.0.0/4', '240.0.0.0/4',
]) {
  const [ip, bits] = subnet.split('/');
  reserved.addSubnet(ip, Number(bits));
}
reserved.addAddress('168.63.129.16'); // Azure platform virtual address

export function publicIPv4(ip: string) {
  return isIPv4(ip) && !reserved.check(ip);
}

const endpoint = z.object({
  name: z.string().trim().min(1).max(60),
  url: z.string().max(1024).url().refine(value => {
    if (!URL.canParse(value)) return false;
    const { protocol, port, hostname, username, password, search, hash } = new URL(value);
    return protocol === 'https:' && !port && !username && !password && !search && !hash &&
      !isIP(hostname) && /^[a-z0-9.-]+\.[a-z]{2,63}$/.test(hostname) &&
      !/\.(?:local|localhost|internal|home|lan)$/.test(hostname);
  }),
}).strict();

export function endpoints(config = '') {
  try {
    const entries = z.array(endpoint).max(8).parse(JSON.parse(config.trim() || '[]'));
    return new Set(entries.map(item => item.name)).size === entries.length ? entries : null;
  } catch {
    return null;
  }
}

type Sample = {
  time: string;
  status: number | null;
  elapsed: number | null;
  deployment: string | null;
};

const history = new Map<string, Sample[]>();
const deployments = new Set(['building', 'ready', 'failed', 'cancelled', 'queued']);

async function probe(url: URL): Promise<Sample> {
  const start = performance.now();
  try {
    // Connect only to a vetted A record. SNI/TLS still verifies the configured host.
    const addresses = await new Resolver({ timeout: 1200, tries: 1 }).resolve4(url.hostname);
    if (!addresses.length || !addresses.every(publicIPv4)) throw new Error('Blocked address');
    return await new Promise<Sample>((resolve, reject) => {
      const req = request({
        hostname: addresses[0],
        servername: url.hostname,
        headers: { Host: url.hostname, 'User-Agent': 'PortfolioMonitor/1.0' },
        path: url.pathname,
        agent: false,
        signal: AbortSignal.timeout(3500),
        maxHeaderSize: 16384,
      }, res => {
        const state = res.headers['x-deployment-status'];
        res.destroy(); // Only headers are measured. No body parsing or redirects.
        resolve({
          time: new Date().toISOString(),
          status: res.statusCode ?? null,
          elapsed: Math.round(performance.now() - start),
          deployment: typeof state === 'string' && deployments.has(state) ? state : null,
        });
      });
      req.once('error', reject);
      req.end();
    });
  } catch {
    return { time: new Date().toISOString(), status: null, elapsed: null, deployment: null };
  }
}

export async function checkServices(config: string | undefined, check = probe) {
  const selected = endpoints(config);
  const services = await Promise.all((selected ?? []).map(async ({name, url}) => {
    const sample = await check(new URL(url));
    const samples = [...(history.get(url) ?? []), sample].slice(-24);
    history.set(url, samples);
    return { name, samples };
  }));
  return { invalid: !selected, services };
}

export const getStatus = snapshot(() => checkServices(process.env.PROJECT_HEALTH_ENDPOINTS), 60_000);
export type StatusReport = Awaited<ReturnType<typeof getStatus>>;
