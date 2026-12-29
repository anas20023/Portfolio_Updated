import { percentile, type Metric } from './metrics';

export type Row = [string, string | number | null];
export type Group = { title: string; rows: Row[] };
export type Summary = { totals: Row[]; groups: Group[] };

function top(items: (string | undefined)[]): Row[] {
  const counts = new Map<string, number>();
  for (const value of items) {
    const name = value || 'Unknown';
    counts.set(name,(counts.get(name)??0)+1);
  }
  return [...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,20);
}

const sum = (items: Metric[]) => items.reduce((n,item)=>n+(item.value??0),0);
const decimal = (n:number) => Number(n.toFixed(2));

export function audience(data: Metric[], seen: Set<string>, now: Date): Summary {
  const rows = data.filter(m=>m.session);
  const views = rows.filter(m=>m.event==='page_view');
  const visitors = new Set(views.map(m=>m.visitor!));
  const returning = [...visitors].filter(id=>seen.has(id)).length;
  const sessions = new Map<string, Metric>();
  for (const view of views) if (!sessions.has(view.session!)) sessions.set(view.session!,view);
  const engagement = rows.filter(m=>m.event==='engagement');
  const event = (name: string)=>rows.filter(m=>m.event===name);
  const active = new Set(rows.filter(m=>now.getTime()-m.time.getTime()<300000).map(m=>m.visitor));
  return {
    totals: [
      ['Visitors', visitors.size], ['Page views', views.length], ['Sessions', sessions.size],
      ['First observed visitors', visitors.size-returning], ['Returning visitors',returning],
      ['Active in final 5 min', active.size],
      ['Mean engagement per session (s)', sessions.size && engagement.length ? decimal(sum(engagement)/sessions.size) : null],
      ['CV downloads', event('resume_download').length], ['Project views',event('project_view').length],
      ['Contact conversions',event('contact_submit').length], ['Article views',event('article_view').length],
      ['Articles completed',event('article_read_complete').length],
      ['Article CTA clicks',event('article_cta_click').length], ['Article shares',event('article_share').length], ['Tool uses',event('developer_tool_used').length],
      ['Lab experiments',event('lab_experiment_started').length], ['Affiliate clicks',event('affiliate_link_click').length],
    ],
    groups: [
      {title:'Traffic sources (sessions)',rows:top([...sessions.values()].map(m=>m.referrer||'Direct or unknown'))},
      {title:'Landing pages (sessions)',rows:top([...sessions.values()].map(m=>m.path))},
      {title:'Countries (views)',rows:top(views.map(m=>m.country))},
      {title:'Devices (views)',rows:top(views.map(m=>m.device))},
      {title:'Browsers (views)',rows:top(views.map(m=>m.browser))},
      {title:'Article views',rows:top(event('article_view').map(m=>m.path))},
      {title:'Project views',rows:top(event('project_view').map(m=>m.path))},
      {title:'Developer tools',rows:top(event('developer_tool_used').map(m=>m.slug))},
      {title:'Affiliate clicks by link',rows:top(event('affiliate_link_click').map(m=>m.slug))},
      {title:'Interaction counts',rows:top(rows.filter(m=>!['page_view','engagement','CLS','LCP','INP','frontend_error'].includes(m.event)).map(m=>m.event))},
    ],
  };
}

export function operational(data: Metric[]): Summary {
  const http=data.filter(m=>m.event==='http');
  const errors=http.filter(m=>(m.status??0)>=500);
  const ai=data.filter(m=>m.event==='gemini');
  const samples=(event:string)=>data.filter(m=>m.event===event&&m.value!=null).map(m=>m.value!);
  const latency=samples('http');
  return {
    totals:[
      ['HTTP requests',http.length], ['Server errors',errors.length],
      ['API error rate (%)', http.length?decimal(100*errors.length/http.length):null],
      ['P50 latency (ms)',percentile(latency,.50)], ['P95 latency (ms)',percentile(latency,.95)], ['P99 latency (ms)',percentile(latency,.99)],
      ['P75 LCP (ms)',percentile(samples('LCP'),.75)], ['P75 CLS',percentile(samples('CLS'),.75)], ['P75 INP (ms)',percentile(samples('INP'),.75)],
      ['Frontend errors',data.filter(m=>m.event==='frontend_error').length],
      ['Backend exceptions',data.filter(m=>m.event==='backend_error').length],
      ['Gemini streams',ai.length], ['Streams with token counts',ai.filter(m=>m.outputTokens!=null).length],
      ['Estimated AI cost (USD)',ai.length&&ai.every(m=>m.estimatedUsd!=null)
        ?ai.reduce((n,m)=>n+(m.estimatedUsd??0),0).toFixed(8):'Unavailable'],
      ['Reported input tokens',ai.some(m=>m.inputTokens!=null)?ai.reduce((n,m)=>n+(m.inputTokens??0),0):null],
      ['Reported output and thinking tokens',ai.some(m=>m.outputTokens!=null)?ai.reduce((n,m)=>n+(m.outputTokens??0),0):null],
    ],
    groups:[
      {title:'HTTP statuses',rows:top(http.map(m=>String(m.status)))},
      {title:'Requests per route',rows:top(http.map(m=>m.path))},
      {title:'Recent errors (UTC)',rows:data.filter(m=>(m.status??0)>=500 || m.event.endsWith('_error')).slice(-15).reverse()
        .map(m=>[m.time.toISOString()+' '+m.path+' '+(m.status??m.event), m.id??'No ID'])},
    ],
  };
}

export function trend(data:Metric[], start:Date, days:number, event:string):Row[]{
  const values=Array<number>(days).fill(0);
  for (const item of data) {
    const i=Math.floor((item.time.getTime()-start.getTime())/86400000);
    if(item.event===event&&i>=0&&i<days) values[i]++;
  }
  return values.map((n,i)=>[new Date(start.getTime()+86400000*i).toISOString().slice(0,10),n]);
}
