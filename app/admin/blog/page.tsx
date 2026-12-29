'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import ReactMarkdown from 'react-markdown';
import gfm from 'remark-gfm';
import highlight from 'rehype-highlight';
import {Plus,PenLine} from 'lucide-react';
import {MarkdownEditor} from '@/components/admin/MarkdownEditor';
import {blogStates,topicSlug,type AdminPost} from '@/data/articles';

type Topic={_id:string;name:string;description:string};
type Library={posts:AdminPost[];categories:Topic[];tags:Topic[]};
const input='mt-1 block w-full min-w-0 rounded-lg border border-border bg-background p-2 text-sm';
async function request(method='GET',body?:object,path='/api/admin/blog'){
  const response=await fetch(path,{method,cache:'no-store',
    headers:body&&!(body instanceof FormData)?{'Content-Type':'application/json'}:{},
    body:body instanceof FormData?body:JSON.stringify(body)});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Request failed.');
  return result;
}
function localTime(value?:string|null){
  if(!value)return '';
  const date=new Date(value);
  return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}

export default function BlogAdmin(){
  const [library,setLibrary]=useState<Library>({posts:[],categories:[],tags:[]});
  const [busy,setBusy]=useState(true);
  const [note,setNote]=useState('');
  const [q,setQ]=useState('');
  const [filter,setFilter]=useState('');
  const [sort,setSort]=useState('updated');
  const [editing,edit]=useState<AdminPost|null>();
  const [topic,setTopic]=useState({kind:'category',slug:'',name:'',description:''});
  async function run(action:()=>Promise<void>,message=''){
    setBusy(true);setNote('');
    try{await action();setNote(message)}
    catch(error){setNote(error instanceof Error?error.message:'Unable to load articles.')}
    finally{setBusy(false)}
  }
  async function refresh(){setLibrary(await request())}
  useEffect(()=>{
    let active=true;
    request().then(result=>{if(active)setLibrary(result)})
      .catch(error=>{if(active)setNote(error.message)})
      .finally(()=>{if(active)setBusy(false)});
    return ()=>{active=false};
  },[]);
  const posts=library.posts.filter(a=>(!filter||a.status===filter)&&[a.title,a.slug,a.category,...a.tags].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  if(sort==='date')posts.sort((a,b)=>(b.publishedAt||'').localeCompare(a.publishedAt||''));
  if(sort==='status')posts.sort((a,b)=>a.status.localeCompare(b.status));

  return <section className="mx-auto grid max-w-5xl gap-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold">{editing===undefined?'Articles':editing?'Edit article':'New article'}</h1>
      {editing===undefined?<button className="control primary" disabled={busy} onClick={()=>{edit(null);setNote('')}}><Plus size={16}/> New article</button>:
        <button className="control" disabled={busy} onClick={()=>{edit(undefined);setNote('')}}>Cancel</button>}
    </div>
    {(note||busy)&&<p role="status" className="sticky top-2 z-10 rounded-lg border border-border bg-background p-3">{busy?'Working…':note}</p>}
    <fieldset disabled={busy} className="grid min-w-0 gap-5">
    {editing!==undefined?<Editor post={editing} library={library} upload={(file,done)=>run(async()=>{
      const form=new FormData();form.append('file',file);
      done((await request('POST',form,'/api/admin/upload')).url);
    })} save={data=>run(async()=>{
      await request(editing?'PUT':'POST',data);edit(undefined);await refresh()
    },'Article saved.')}/>:
    <>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <input className={input} type="search" aria-label="Search articles" placeholder="Search articles…" value={q} onChange={e=>setQ(e.target.value)}/>
        <select className={input} aria-label="Publication status" value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">All statuses</option>{blogStates.map(s=><option key={s}>{s}</option>)}
        </select>
        <select className={input} aria-label="Sort by" value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="updated">Recently edited</option><option value="date">Publication date</option><option value="status">Status</option>
        </select>
      </div>
      <div className="divide-y divide-border rounded-xl border border-border">
        {!posts.length&&<p className="p-5 text-muted">No matching articles</p>}
        {posts.map(a=><div key={a._id} className="flex flex-wrap items-center gap-2 p-4">
          <div className="mr-auto min-w-0 break-words"><h2 className="font-semibold">{a.title}</h2>
            <p className="text-xs text-muted">{a.status} · {localTime(a.scheduledAt||a.publishedAt||a.updatedAt).replace('T',' ')}</p></div>
          <button className="control" onClick={()=>{edit(a);setNote('')}}><PenLine size={14}/>Edit</button>
          <Link className="control" href={'/admin/analytics?article='+a.slug}>Analytics</Link>
          {a.status!=='ARCHIVED'&&<button className="control" onClick={()=>{
            if(confirm('Archive “'+a.title+'”?'))void run(async()=>{await request('DELETE',undefined,'/api/admin/blog?id='+a._id);await refresh()},'Archived.')
          }}>Archive</button>}
        </div>)}
      </div>
      <details className="rounded-xl border border-border p-4">
        <summary className="cursor-pointer font-semibold">Categories and tags</summary>
        {(['category','tag'] as const).map(kind=><div key={kind} className="my-4 flex flex-wrap items-center gap-2">
          <button className="control" onClick={()=>setTopic({kind,slug:'',name:'',description:''})}>New {kind}</button>
          {(kind==='tag'?library.tags:library.categories).map(t=><button className="chip" key={t._id} onClick={()=>setTopic({kind,slug:t._id,name:t.name,description:t.description||''})}>{t.name}</button>)}
        </div>)}
        <form className="grid gap-3" onSubmit={e=>{e.preventDefault();void run(async()=>{
          await request('PATCH',{...topic,slug:topic.slug||topicSlug(topic.name)});await refresh()
        },'Topic saved.')}}>
          <label>Name of {topic.kind}<input required className={input} value={topic.name} onChange={e=>setTopic({...topic,name:e.target.value})}/></label>
          <p className="text-sm text-muted">Permanent slug /{topic.slug||topicSlug(topic.name)}</p>
          <label>Description<textarea className={input} value={topic.description} onChange={e=>setTopic({...topic,description:e.target.value})}/></label>
          <button className="control justify-self-start">Save {topic.kind}</button>
        </form>
      </details>
    </>}
    </fieldset>
  </section>
}

type EditorProps={post:AdminPost|null;library:Library;save:(data:object)=>void;upload:(file:File,done:(url:string)=>void)=>void};
function Editor({post,library,save,upload}:EditorProps){
  const [title,setTitle]=useState(post?.title||'');
  const [content,setContent]=useState(post?.content||'');
  const [cover,setCover]=useState(post?.coverImage||'');
  const [alt,setAlt]=useState(post?.coverAlt||'');
  const [status,setStatus]=useState<AdminPost['status']>(post?.status||'DRAFT');
  return <form className="grid min-w-0 gap-5" onSubmit={event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.currentTarget));
    save({...data,id:post?._id,title,slug:data.slug||topicSlug(title),content,coverImage:cover,coverAlt:alt,status,
      scheduledAt:status==='SCHEDULED'?new Date(String(data.time)).toISOString():null,
      tags:String(data.tags).split(',').map(t=>t.trim()).filter(Boolean),featured:!!data.featured,diagram:post?.diagram});
  }}>
    <label>Title<input className={input} required value={title} onChange={e=>setTitle(e.target.value)}/></label>
    <label>Slug<input className={input} name="slug" defaultValue={post?.slug} placeholder={topicSlug(title)}/></label>
    <label>Excerpt<textarea className={input} name="excerpt" defaultValue={post?.excerpt}/></label>
    <MarkdownEditor label="Article Markdown" value={content} onChange={setContent} rows={15}/>
    <details className="min-w-0 rounded-lg border border-border p-4">
      <summary className="cursor-pointer">Live article preview</summary>
      <div className="markdown mt-4 overflow-auto">
        <h1>{title}</h1>
        {cover.startsWith('https://')&&<Image unoptimized width={1200} height={630} className="h-auto" src={cover} alt={alt} referrerPolicy="no-referrer"/>}
        <ReactMarkdown skipHtml remarkPlugins={[gfm]} rehypePlugins={[[highlight,{ignoreMissing:true}]]}>{content}</ReactMarkdown>
      </div>
    </details>
    <div className="grid gap-4 sm:grid-cols-2">
      <label>Category<input className={input} required name="category" defaultValue={post?.category||'Engineering'} list="categories"/></label>
      <datalist id="categories">{library.categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</datalist>
      <label>Tags, comma separated<input className={input} name="tags" defaultValue={post?.tags.join(', ')}/>
        <span className="text-xs text-muted">{library.tags.map(t=>t._id).join(', ')}</span></label>
      <label>Cover URL<input className={input} type="url" value={cover} onChange={e=>setCover(e.target.value)}/></label>
      <label>Cover description<input className={input} value={alt} onChange={e=>setAlt(e.target.value)}/></label>
      <label>Upload cover<input className={input} type="file" accept="image/png,image/webp,image/jpeg,image/avif" onChange={e=>{
        const file=e.target.files?.[0];if(file)upload(file,setCover)
      }}/></label>
      <label>Canonical URL<input className={input} type="url" name="canonicalUrl" defaultValue={post?.canonicalUrl}/></label>
      <label>SEO title<input className={input} name="seoTitle" defaultValue={post?.seoTitle}/></label>
      <label>SEO description<textarea className={input} name="seoDescription" defaultValue={post?.seoDescription}/></label>
      <label>Status<select className={input} value={status} onChange={e=>setStatus(e.target.value as AdminPost['status'])}>{blogStates.map(s=><option key={s}>{s}</option>)}</select></label>
      {status==='SCHEDULED'&&<label>Publish at (local time)<input type="datetime-local" name="time" className={input} defaultValue={localTime(post?.scheduledAt)} required/></label>}
    </div>
    <label><input type="checkbox" name="featured" defaultChecked={post?.featured}/> Featured article</label>
    <button className="control primary justify-self-start">{{DRAFT:'Save draft',PUBLISHED:'Publish',SCHEDULED:'Schedule',ARCHIVED:'Archive'}[status]}</button>
  </form>
}
