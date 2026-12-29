'use client';

import { useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import type { Report } from '@/lib/admin-report';
import type { Row } from '@/lib/metrics-reports';
import { csv } from '@/lib/metrics';

const panel = 'min-w-0 rounded-xl border border-border bg-surface p-4 sm:p-5';
const button = 'inline-flex items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-surface-raised transition-colors';
const format = (value:Row[1]) => value == null ? '—' : value.toLocaleString();

function download(data:Report,mode:string) {
  const content=csv([
    ['From (UTC)',data.start,'To (UTC)',data.end],['Article',data.article],
    ['Section','Metric','Value','Previous period'],
    ...data.totals.map(([k,v],i)=>['Summary',k,v,data.previous[i]?.[1]??null]),
    ...data.daily.map(([k,v])=>['Daily',k,v]),
    ...data.groups.flatMap(group=>group.rows.map(([k,v])=>[group.title,k,v])),
  ]);
  const link=document.createElement('a');
  link.download=mode+'-'+data.start+'-'+data.end+'.csv';
  link.href=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8;'}));
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

function Chart({daily,title}:{daily:Row[];title:string}) {
  const max=Math.max(1,...daily.map(([,count])=>Number(count)));
  return <figure className={panel}>
    <figcaption className="font-medium">{title} per day <span className="text-xs text-muted">UTC</span></figcaption>
    <div className="mt-6 flex h-36 items-end gap-1 border-b border-border">
      {daily.map(([day,count])=><div key={day} title={day+' · '+count}
        className="flex h-full min-w-0 flex-1 flex-col justify-end gap-1 text-center">
        <span className={daily.length<=7?'truncate text-xs tabular-nums':'sr-only'}>{count}</span>
        <div className="mx-auto w-full max-w-16 rounded-t-sm bg-accent/85" style={{height:(Number(count)/max*80)+'%'}} />
      </div>)}
    </div>
    <div className="mt-2 flex justify-between text-xs text-muted"><span>{daily[0][0]}</span>{daily.length>1&&<span>{daily.at(-1)?.[0]}</span>}</div>
    <details className="mt-4 text-sm"><summary className="cursor-pointer text-muted">Daily figures</summary><Rows rows={daily}/></details>
  </figure>;
}

function Rows({rows}:{rows:Row[]}) {
  return rows.length?<table className="mt-3 w-full table-fixed text-sm [overflow-wrap:anywhere]">
    <thead className="sr-only"><tr><th>Metric</th><th>Value</th></tr></thead>
    <tbody className="divide-y divide-border">
      {rows.map(([k,v],i)=><tr key={i}>
        <th scope="row" className="py-2 pr-2 text-left font-normal text-muted">{k}</th>
        <td className="text-right tabular-nums">{format(v)}</td>
      </tr>)}
    </tbody>
  </table>:<p className="mt-3 text-sm text-muted">No samples available</p>;
}

export function MetricsReport({mode}:{mode:'analytics'|'monitoring'}) {
  const [query,setQuery]=useState<string|null>(null);
  const [data,setData]=useState<Report>();
  const [error,setError]=useState('');
  const [version,setVersion]=useState(0);
  const [loading,setLoading]=useState(true);
  const monitor=mode==='monitoring';
  useEffect(()=>{
    const abort=new AbortController();
    fetch('/api/admin/'+mode+(query??window.location.search),{signal:abort.signal,cache:'no-store'})
      .then(async response=>{
        const result=await response.json();
        if(!response.ok) throw new Error(result.message||'Could not load report.');
        if(!abort.signal.aborted) setData(result);
      })
      .catch(e=>{if(!abort.signal.aborted)setError(e.message);})
      .finally(()=>{if(!abort.signal.aborted)setLoading(false);});
    return ()=>abort.abort();
  },[mode,query,version]);

  function refresh(search:string|null) {
    setLoading(true);
    setError('');
    setQuery(search);
    setVersion(v=>v+1);
    if(search!==null) window.history.replaceState(null,'',window.location.pathname+search);
  }

  return <section className="space-y-5" aria-busy={loading}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{monitor?'Application health':'Audience & engagement'}</h2>
        <p className="mt-1 text-xs text-muted" aria-live="polite">{loading?'Refreshing…':data?'Updated '+new Date(data.updatedAt).toLocaleString():'Report unavailable'}</p>
      </div>
      <button disabled={!data||loading||!!error} onClick={()=>data&&download(data,mode)} className={button+' disabled:opacity-50'}><Download size={15}/> Export CSV</button>
    </div>
    <form key={data?.start+'-'+data?.end} className="flex flex-wrap items-end gap-3" onSubmit={event=>{
      event.preventDefault();
      const form=new FormData(event.currentTarget);
      const params=new URLSearchParams();
      for(const [key,value] of form) if(value) params.set(key,String(value));
      if(data?.article) params.set('article',data.article);
      refresh('?'+params);
    }}>
      {['from','to'].map((key,i)=><label key={key} className="grid gap-1 text-xs text-muted">{i?'Through':'From'} (UTC)
        <input name={key} type="date" defaultValue={i?data?.end:data?.start} className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground" />
      </label>)}
      <button className={button} disabled={loading}><RefreshCw size={14}/> Apply</button>
      <button className={button} type="button" onClick={()=>refresh('')}>Last 7 days</button>
      {data?.article&&<button className={button+' break-all'} type="button" onClick={()=>refresh('?from='+data.start+'&to='+data.end)}>Clear article · {data.article} ×</button>}
    </form>
    {error?<p role="alert" className={panel}>{error}</p>:loading?<div className={panel+' h-60 motion-safe:animate-pulse'}>Loading report…</div>:data&&<>
      {!data.enabled||data.warning||!data.daily.length?<p role="status" className={panel+' text-sm text-muted'}>
        {data.warning||(!data.enabled?'Local measurement is disabled. Enable METRICS_ENABLED and MongoDB in production to collect samples.':'No local samples in this period.')}
      </p>:<>
        <p className="text-xs text-muted">Compared with the preceding {data.daily.length} UTC day(s). Today is partial. A dash means no measurement.</p>
        <dl className="grid grid-cols-2 gap-3 xl:grid-cols-3">
          {data.totals.map(([name,value],i)=><div key={name} className={panel}>
            <dt className="text-xs text-muted">{name}</dt>
            <dd className="mt-2 break-words text-xl font-semibold tabular-nums">{format(value)}</dd>
            <dd className="mt-1 text-xs text-muted">Previous · {format(data.previous[i][1])}</dd>
          </div>)}
        </dl>
        <Chart title={monitor?'HTTP requests':'Page views'} daily={data.daily}/>
      </>}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {data.groups.map(group=><section className={panel} key={group.title}><h3 className="font-medium">{group.title}</h3><Rows rows={group.rows}/></section>)}
      </div>
    </>}
  </section>;
}
