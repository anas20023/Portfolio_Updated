'use client';
import {useState} from 'react';
import {Share2} from 'lucide-react';
import {track} from '@/lib/analytics';

export function Share({slug,title}:{slug:string;title:string}){
  const [note,setNote]=useState('');
  async function share(){
    const url=location.origin+'/blog/'+slug;
    try{
      if(navigator.share)await navigator.share({url,title});
      else {await navigator.clipboard.writeText(url);setNote('Link copied')}
      track('article_share',slug);
    } catch(error){
      if(!(error instanceof Error&&error.name==='AbortError'))setNote('Copy this address to share '+url);
    }
  }
  return <div className="my-8 flex flex-wrap items-center gap-3">
    <button onClick={share} className="control"><Share2 size={16}/> Share article</button>
    <span role="status" className="break-all">{note}</span>
  </div>
}
