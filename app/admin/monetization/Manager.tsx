'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Resource } from '@/lib/commerce';

const empty:Resource = {id:'',name:'',provider:'',url:'',description:'',article:'',active:false};
type Counts={slug:string;count:number}[];

export function Manager({links,current,previous,days}:{links:Resource[];current?:Counts;previous?:Counts;days:number}){
  const router=useRouter();
  const [draft,setDraft]=useState<Resource|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const entries=links.map(link=>({...link,
    clicks:current?current.find(c=>c.slug===link.id)?.count??0:null,
    earlier:previous?previous.find(c=>c.slug===link.id)?.count??0:null,
  }));
  const peak=Math.max(1,...entries.map(row=>row.clicks??0));

  async function save(item:Resource,remove=false){
    if(remove&&!confirm('Delete this affiliate link? Deactivate it instead to retain its reporting label.'))return;
    const {id,...values}=item;
    setBusy(true);
    setMessage('');
    try {
      const response=await fetch('/api/admin/affiliate',{
        method:remove?'DELETE':'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(remove?{id}:id?item:values),
      });
      if(!response.ok) throw new Error((await response.json().catch(()=>null))?.error||'Unable to save. Check your session and try again.');
      setMessage(remove?'Link deleted.':'Link saved.');
      setDraft(null);
      router.refresh();
    }catch(error){setMessage(error instanceof Error?error.message:'Unable to save.');}
    finally{setBusy(false);}
  }

  function download(){
    const rows=[['Link ID','Placement','Clicks','Previous clicks'],...entries.map(row=>[row.id,row.article||'resources',row.clicks,row.earlier])];
    const objectUrl=URL.createObjectURL(new Blob([rows.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}));
    const anchor=document.createElement('a');
    anchor.href=objectUrl;
    anchor.download='affiliate-clicks-'+days+'d.csv';
    anchor.click();
    setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);
  }
  return <section id="links" className="space-y-4">
    <div className="flex flex-wrap items-center gap-2">
      <h3 className="mr-auto text-lg font-semibold">Affiliate links</h3>
      {entries.length>0&&current&&<button className="control" onClick={download}>Export CSV</button>}
      {!draft&&<button className="control primary" onClick={()=>{setDraft(empty);setMessage('')}}><Plus size={15}/>Add link</button>}
    </div>
    <p className="text-sm" role="status">{message}</p>
    {draft&&<form onSubmit={e=>{e.preventDefault();void save(draft)}}>
      <fieldset disabled={busy} className="grid min-w-0 gap-4 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2">
        {(['name','provider','url','article','description'] as const).map(key=>
          <label key={key} className={'grid gap-1 text-sm '+(['url','article','description'].includes(key)?'sm:col-span-2':'')}>
            {{name:'Name',provider:'Provider',url:'Destination URL (HTTPS)',article:'Article slug (blank for Resources)',description:'Description'}[key]}
            <input required={key!=='article'} type={key==='url'?'url':'text'} value={draft[key]}
              onChange={e=>setDraft({...draft,[key]:e.target.value})} className="min-w-0 rounded-md border border-border bg-background p-2" />
          </label>)}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={draft.active} onChange={e=>setDraft({...draft,active:e.target.checked})}/>Active
        </label>
        <div className="flex flex-wrap justify-end gap-2">
          <button className="control" type="button" onClick={()=>setDraft(null)}>Cancel</button>
          <button className="control primary">{busy?'Saving…':'Save link'}</button>
        </div>
      </fieldset>
    </form>}
    {!links.length&&<p className="text-sm text-muted">No affiliate links yet. New links start inactive.</p>}
    {entries.map(row=><div className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-4" key={row.id}>
      <div className="min-w-0 flex-1 basis-48 [overflow-wrap:anywhere]">
        <h4 className="font-medium">{row.name} · {row.active?'Active':'Inactive'}</h4>
        <p className="text-sm text-muted">{row.provider} · {row.article?'/blog/'+row.article:'/resources'}</p>
        {row.clicks!==null&&<>
          <meter className="w-full max-w-xs" aria-label={row.name+' clicks'} min={0} max={peak} value={row.clicks}/>
          <p className="text-xs">{row.clicks} clicks · {row.earlier} previously</p>
        </>}
      </div>
      <div className="flex gap-2">
        <button disabled={busy||!!draft} className="control" onClick={()=>{setMessage('');setDraft(rowToDraft(row));document.getElementById('links')?.scrollIntoView()}}><Pencil size={14}/>Edit</button>
        <button disabled={busy||!!draft} className="control" aria-label={'Delete '+row.name} onClick={()=>save(row,true)}><Trash2 size={15}/></button>
      </div>
    </div>)}
  </section>
}

function rowToDraft({id,name,provider,description,active,url,article}:Resource):Resource{
  return {id,name,provider,description,active,url,article};
}
