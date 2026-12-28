'use client';
import {useState} from 'react';
import {ArrowRight} from 'lucide-react';
import type {FlowStep} from '@/data/flows';

export function Flow({steps}:{steps:FlowStep[]}) {
  const [active,setActive]=useState(0);
  if (!steps.length) return null;
  return <div className="my-6 rounded-xl border border-border p-4 sm:p-6">
    <ol className="flex flex-col gap-3 sm:flex-row">
      {steps.map(({label},i)=><li key={label} className="flex flex-1 flex-col items-center gap-3 sm:flex-row">
        {i>0 && <ArrowRight aria-hidden size={16} className="shrink-0 rotate-90 text-muted sm:rotate-0"/>}
        <button aria-pressed={i===active} onClick={()=>setActive(i)} className={'control w-full '+(i===active?'primary':'')}>{label}</button>
      </li>)}
    </ol>
    <p aria-live="polite" className="mt-5 text-sm leading-relaxed text-muted">{steps[active].detail}</p>
  </div>
}
