// Per-process budgets. Enforce global quotas at the reverse proxy on multi-instance hosts.
export function makeBudget(maxKeys = 4096) {
  const windows = new Map<string, { count: number; until: number }>();
  return (key: string, limit: number, windowMs: number, now = Date.now()) => {
    let entry = windows.get(key);
    if (!entry || entry.until <= now) {
      if (windows.size >= maxKeys) {
        for (const [k, item] of windows) if (item.until <= now) windows.delete(k);
        if (windows.size >= maxKeys) return false;
      }
      entry = { count: 0, until: now + windowMs };
      windows.set(key, entry);
    }
    if (entry.count >= limit) return false;
    entry.count++;
    return true;
  };
}

const budget = makeBudget();
export function allowRequest(request: Request, scope: string, limit: number, windowMs = 60_000) {
  // Only use a forwarding header if the deployment overwrites it at its edge.
  const header = process.env.TRUSTED_CLIENT_IP_HEADER;
  const client = header ? request.headers.get(header)?.slice(0, 64) : null;
  return budget(scope + ':global', limit * 20, windowMs)
    && budget(scope + ':client:' + (client || 'shared'), limit, windowMs);
}
