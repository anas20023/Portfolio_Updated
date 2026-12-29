'use client';
import {useState} from 'react';
import {Dialog} from '@base-ui/react/dialog';
import {saveConsent,useConsent} from '@/lib/analytics';

export function PrivacyControls(){
  const state=useConsent();
  const [error,setError]=useState(false);
  return <Dialog.Root>
    <Dialog.Trigger className="hover:underline">Privacy settings</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40"/>
      <Dialog.Popup className="panel fixed top-1/2 left-1/2 z-50 max-h-[90svh] w-[min(92vw,28rem)] -translate-1/2 overflow-auto rounded-xl p-6">
        <Dialog.Title className="text-xl font-semibold">Privacy settings</Dialog.Title>
        <Dialog.Description className="my-3 text-sm text-muted">Optional features are off until you choose them. You can change these settings here anytime.</Dialog.Description>
        <form onSubmit={e=>{
          e.preventDefault();
          const data=new FormData(e.currentTarget);
          try{
            saveConsent({analytics:data.has('analytics'),recordings:data.has('recordings'),ads:data.has('ads')});
            location.reload();
          }catch{setError(true)}
        }}>
          {(['analytics','recordings','ads'] as const).map((key,i)=><label key={key} className="flex items-start gap-3 border-t border-border py-4 text-sm">
            <input type="checkbox" name={key} defaultChecked={state[key]} className="mt-1 size-4"/>
            {['Site analytics, Google Analytics and performance metrics','Microsoft Clarity on About and Experience','Advertising on eligible content'][i]}
          </label>)}
          {error&&<p role="alert">Storage is disabled. Your preferences could not be saved.</p>}
          <div className="flex justify-between gap-3"><Dialog.Close className="control">Cancel</Dialog.Close><button className="control primary">Save preferences</button></div>
        </form>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
}
