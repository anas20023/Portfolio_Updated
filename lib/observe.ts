import { after } from 'next/server';
import { randomUUID } from 'node:crypto';
import { metricsEnabled, record } from '@/lib/metrics-store';

function log(path: string, status: number, id: string) {
  console.error(JSON.stringify({level:'error',event:'http_failure',path,status,id}));
}

// Keep streaming responses streaming. Time measures the return of response headers.
export function observe<Args extends unknown[]>(path: string, handler: (...args:Args)=>Promise<Response>|Response, cacheable=false) {
  return async (...args:Args):Promise<Response> => {
    const start=performance.now();
    const id=randomUUID();
    let status=500;
    try {
      const response=await handler(...args);
      status=response.status;
      if (status>=500) log(path,status,id);
      // Redirect responses can have immutable headers.
      if (!cacheable && (status<300 || status>=400)) response.headers.set('x-request-id',id);
      return response;
    } finally {
      if (metricsEnabled()) {
        const value=Math.round(performance.now()-start);
        after(async()=>{
          try { await record({event:'http',path,status,id,value}); }
          catch { console.warn(JSON.stringify({event:'metrics_unavailable',id})); }
        });
      }
    }
  };
}
