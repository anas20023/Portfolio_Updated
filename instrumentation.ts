import type { Instrumentation } from 'next';

export const onRequestError: Instrumentation.onRequestError = async (_error, _request, context) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NODE_ENV !== 'production') return;
  const id = crypto.randomUUID();
  // Framework route template only. Never serialize the URL, headers, body or exception text.
  const path = context.routePath;
  console.error(JSON.stringify({ level:'error',event:'backend_error',path,id }));
  if (process.env.METRICS_ENABLED !== 'true') return;
  try {
    const {record} = await import('./lib/metrics-store');
    await record({event:'backend_error',path,id});
  } catch { /* Never recursively report a monitoring failure. */ }
};
