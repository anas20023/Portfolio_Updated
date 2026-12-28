// Discrete seconds. Every request in a batch arrives at the start of that second.
export function limitTraffic(
  batches: number[], capacity: number, policy: 'bucket' | 'window', rateOrWindow: number,
) {
  let available = capacity;
  const admitted: number[] = [];
  return batches.map((incoming, time) => {
    available = policy === 'bucket'
      ? Math.min(capacity, available + rateOrWindow)
      : available + (admitted[time - rateOrWindow] ?? 0);
    const accepted = Math.min(incoming, available);
    admitted.push(accepted);
    available -= accepted;
    return { accepted, rejected: incoming - accepted, available };
  });
}

// Jobs arrive together. Each worker handles its own queue serially at unit speed.
export function distribute(jobs: number[], workers: number, policy: 'round' | 'least') {
  const loads = Array<number>(workers).fill(0);
  jobs.forEach((cost, index) => {
    const worker = policy === 'round' ? index % workers : loads.indexOf(Math.min(...loads));
    loads[worker] += cost;
  });
  return loads;
}

export function simulateCache(keys: string[], capacity: number, policy: 'lru' | 'fifo') {
  const slots: string[] = [];
  return keys.map(key => {
    const index = slots.indexOf(key);
    const hit = index >= 0;
    const evicted = !hit && slots.length === capacity ? slots.shift() : undefined;
    if (hit && policy === 'lru') slots.splice(index, 1);
    if (!hit || policy === 'lru') slots.push(key);
    return { key, hit, evicted, slots: [...slots] };
  });
}

