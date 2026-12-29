import { allowRequest } from '@/lib/rate-limit';
import { incoming, dimensions } from '@/lib/metrics';
import { record, metricsEnabled } from '@/lib/metrics-store';

export async function POST(req: Request) {
  if (!metricsEnabled()) return new Response(null, {status:204});
  if (!allowRequest(req, 'events', 120)) return new Response(null,{status:429});
  const origin = req.headers.get('origin');
  const trusted = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
  if (!origin || origin !== new URL(trusted).origin) return new Response(null,{status:403});
  if (!req.headers.get('content-type')?.startsWith('application/json') || !req.body)
    return new Response(null,{status:415});
  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.length;
      if (size>2048) {
        await reader.cancel();
        return new Response(null,{status:413});
      }
      text += decoder.decode(value,{stream:true});
    }
    const {event,path,visitor,session,id,slug,value,referrer} = incoming.parse(JSON.parse(text + decoder.decode()));
    const country = process.env.VERCEL ? req.headers.get('x-vercel-ip-country') : null;
    try {
      await record({event,path,visitor,session,id,slug,value,referrer,...dimensions(req.headers.get('user-agent')??'',country)});
    } catch {
      return new Response(null,{status:503});
    }
    return new Response(null,{status:204});
  } catch {
    return new Response(null,{status:400});
  }
}
