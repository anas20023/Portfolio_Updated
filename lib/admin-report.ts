import { getStatus } from '@/lib/dashboard/status';
import { checkAdmin } from '@/lib/owner';
import { connectDB } from '@/lib/db';
import { googleReports } from './google-reports';
import { Metrics, metricsEnabled } from './metrics-store';
import { range, slug, type Metric } from './metrics';
import { audience, operational, trend, type Row, type Group } from './metrics-reports';

export interface Report {
  start:string;
  end:string;
  updatedAt:string;
  enabled:boolean;
  article:string|null;
  totals:Row[];
  previous:Row[];
  daily:Row[];
  groups:Group[];
  warning?:string;
}

const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex'};
const error=(message:string,status:number)=>Response.json({message},{status,headers});

async function health(elapsed:number|null):Promise<Group[]> {
  const status=await getStatus();
  return [
    {title:'Current instance',rows:[
      ['Process uptime (s)',Math.floor(process.uptime())],
      ['Report database read (ms)',elapsed],
      ['Provider billing','Unavailable'],
    ]},
    {title:'Successful checks · up to 24 per instance',rows:status.services.map(({name,samples}):Row=>{
      const ok=samples.filter(s=>s.status!==null&&s.status>=200&&s.status<400).length;
      return [name, samples.length ? ok+' / '+samples.length+' ('+Math.round(100*ok/samples.length)+'%)' : null];
    })},
    {title:'Latest service checks',rows:status.invalid?[['Configuration','Invalid']]:status.services.map(({name,samples}):Row=>{
      const last=samples.at(-1);
      return [name,last?.status?last.status+' · '+last.elapsed+' ms · '+last.time:'Unavailable'];
    })},
  ];
}

export async function report(req:Request,monitor:boolean) {
  if(!await checkAdmin()) return error('Owner sign-in required.',401);
  const url=new URL(req.url);
  const article=monitor?null:url.searchParams.get('article');
  if(article!==null&&!slug.safeParse(article).success) return error('Invalid article identifier.',400);
  const now=new Date();
  let period;
  try { period=range(url,now); }
  catch { return error('Use a valid date range of up to 31 days ending today or earlier.',400); }
  const {from,to,previous,start,end,days}=period;
  const enabled=metricsEnabled();
  const result:Report={start,end,article,enabled,updatedAt:now.toISOString(),totals:[],previous:[],daily:[],groups:[]};
  let elapsed=null;
  if(enabled) {
    try {
      await connectDB();
      const timer=performance.now();
      const filter=monitor?{event:{$in:['http','backend_error','frontend_error','gemini','LCP','CLS','INP']}}:
        {session:{$exists:true},...(article&&{path:'/blog/'+article})};
      const data:Metric[]=await Metrics.find({...filter,time:{$gte:previous,$lt:to}}).sort({time:1}).limit(50001).maxTimeMS(5000).lean();
      if(data.length>50000) return error('More than 50,000 samples. Select a shorter range.',422);
      const before=data.filter(m=>m.time<from);
      const current=data.filter(m=>m.time>=from);
      const seen=new Set<string>();
      if(!monitor&&data.length){
        const ids=[...new Set(data.filter(m=>m.event==='page_view').map(m=>m.visitor!))];
        const prior=await Metrics.distinct('visitor',{...filter,event:'page_view',time:{$lt:previous},visitor:{$in:ids}}).maxTimeMS(4000);
        for(const id of prior) if(id) seen.add(id);
      }
      elapsed=Math.round(performance.now()-timer);
      result.previous=(monitor?operational(before):audience(before,seen,from)).totals;
      for(const row of before) if(row.event==='page_view'&&row.visitor) seen.add(row.visitor);
      const summary=monitor?operational(current):audience(current,seen,now<to?now:to);
      if(current.length) {
        result.totals=summary.totals;
        result.groups=summary.groups;
        result.daily=trend(current,from,days,monitor?'http':'page_view');
      }
    } catch {
      result.warning='Could not read stored metrics. Check the database connection or try a shorter range.';
    }
  }
  result.groups.push(...(monitor?await health(elapsed):await googleReports(start,end,article)));
  if(article) result.groups.push({title:'Article revenue',rows:[['Ad attribution','Unavailable']]});
  return Response.json(result,{headers});
}
