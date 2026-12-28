// Per-process cache also coalesces simultaneous refreshes on a cold start.
export function snapshot<T>(read: () => Promise<T>, ttlMs: number) {
  let pending: Promise<T> | undefined;
  let expires = 0;
  return () => {
    if (!pending || expires <= Date.now()) {
      expires = Infinity;
      pending = read().then(value => {
        expires = Date.now() + ttlMs;
        return value;
      }, error => {
        pending = undefined;
        throw error;
      });
    }
    return pending;
  };
}
