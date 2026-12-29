import { z } from 'zod';
import { eventNames } from './events';

export const slug = z.string().regex(/^[a-zA-Z0-9_-]{1,160}$/);
const path = /^\/(?:about|experience|contact|explore|ask|recruiter|skills|lab|terminal|activity|status|privacy|resources|affiliate-disclosure|tools(?:\/[\w-]+)?|project(?:\/[\w-]+)?|blog(?:\/(?:category\/|tag\/)?[\w-]+)?)?$/;
export const incoming = z.object({
  event: z.enum(eventNames).refine(name => !['purchase_completed','meeting_booked'].includes(name)),
  path: z.string().max(180).regex(path),
  consent: z.literal(true),
  visitor: z.string().uuid(),
  session: z.string().uuid(),
  id: z.string().uuid().optional(),
  slug: slug.optional(),
  value: z.number().min(0).max(3600000).optional(),
  referrer: z.string().max(200).regex(/^[a-zA-Z0-9.-]*$/).optional(),
}).strict();

export interface Metric {
  time: Date;
  event: string;
  path: string;
  visitor?: string;
  session?: string;
  slug?: string;
  value?: number;
  id?: string;
  referrer?: string;
  country?: string;
  device?: string;
  browser?: string;
  status?: number;
  inputTokens?: number;
  outputTokens?: number;
  estimatedUsd?: number;
}

export function dimensions(agent: string, country: string | null) {
  return {
    device: /iPad|Tablet/i.test(agent) ? 'Tablet' : /Mobile|Android/i.test(agent) ? 'Mobile' : 'Desktop or other',
    browser: /Edg/i.test(agent) ? 'Edge' : /Firefox|FxiOS/i.test(agent) ? 'Firefox' : /Chrome|CriOS/i.test(agent) ? 'Chrome' : /Safari/i.test(agent) ? 'Safari' : 'Other',
    country: country && /^[A-Z]{2}$/.test(country) ? country : 'Unknown',
  };
}

export function percentile(values: number[], p: number) {
  if (!values.length) return null;
  return values.slice().sort((a,b)=>a-b)[Math.ceil(values.length * p)-1];
}

export function range(url: URL, now = new Date()) {
  const end = url.searchParams.get('to') ?? now.toISOString().slice(0,10);
  const start = url.searchParams.get('from') ?? new Date(now.getTime()-6*86400000).toISOString().slice(0,10);
  if (![start,end].every(date => z.string().date().safeParse(date).success)) throw new RangeError();
  const from = new Date(start);
  const to = new Date(new Date(end).getTime()+86400000);
  const days = (to.getTime()-from.getTime())/86400000;
  if (days<1 || days>31 || from > now || end > now.toISOString().slice(0,10)) throw new RangeError();
  return { from, to, previous: new Date(from.getTime()-days*86400000), start, end, days };
}

export function csv(rows: (string | number | null)[][]) {
  return rows.map(row=>row.map(value=>{
    const text = String(value ?? '');
    const safe = typeof value === 'string' && /^\s*[=+@-]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"','""') + '"';
  }).join(',')).join('\r\n');
}

const rates=z.object({
  model:z.string().min(1),
  inputPerMillionUsd:z.number().min(0).max(1e6),
  outputPerMillionUsd:z.number().min(0).max(1e6),
  verifiedOn:z.string().date(),
}).strict();

export function estimateUsd(model:string|undefined,config:string|undefined,input?:number,output?:number,now=Date.now()){
  if(!config||!model||input==null||output==null||!Number.isSafeInteger(input)||!Number.isSafeInteger(output)||input<0||output<0)return;
  try{
    const rate=rates.parse(JSON.parse(config));
    const age=now-Date.parse(rate.verifiedOn);
    if(rate.model!==model||age<0||age>=30*86400000)return;
    return (rate.inputPerMillionUsd*input+rate.outputPerMillionUsd*output)/1e6;
  }catch{return;}
}
