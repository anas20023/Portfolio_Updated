'use client';

import { useState } from 'react';
import { track } from '@/lib/analytics';
import { maxLength, operations, transform, type Mode } from '@/lib/dev-tools';

export function Workbench(){
  const [mode,setMode]=useState<Mode>('json');
  const [input,setInput]=useState('');
  const [output,setOutput]=useState('');
  const [message,setMessage]=useState('');
  function reset(){setOutput('');setMessage('')}
  function run(){
    try{
      setOutput(transform(mode,input));
      setMessage(mode==='json'||mode==='minify'?'Valid JSON.':'Done.');
      track('developer_tool_used',mode);
    }catch{
      setOutput('');
      setMessage(mode==='uuid'?'UUID generation requires a secure connection.':
        input.length>maxLength?'Use up to 100,000 characters.':
        mode==='json'||mode==='minify'?'Check JSON syntax, nesting depth and size.':
        mode==='text'?'Enter standard Base64 containing UTF-8 text.':'Check the input for malformed characters or escapes.');
    }
  }
  const field='mt-2 block w-full rounded-lg border border-border bg-surface p-3';
  return <section data-clarity-mask="true">
    <label className="block max-w-xs text-sm font-medium">Operation
      <select className={field} value={mode} onChange={e=>{reset();setMode(e.target.value as Mode)}}>
        {Object.entries(operations).map(([key,title])=><option key={key} value={key}>{title}</option>)}
      </select>
    </label>
    <div className={'my-5 grid gap-4 text-sm font-medium '+(mode==='uuid'?'':'md:grid-cols-2')}>
      {mode!=='uuid'&&<label>Input
        <textarea rows={9} autoComplete="off" spellCheck={false} autoCapitalize="off" className={field+' font-mono'}
          placeholder={mode==='json'||mode==='minify'?'{"name":"Example"}':'Paste text here'}
          value={input} onChange={e=>{reset();setInput(e.target.value)}}/>
      </label>}
      <label>Result
        <textarea rows={mode==='uuid'?2:9} readOnly spellCheck={false} className={field+' font-mono'} value={output}/>
      </label>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <button className="control primary" disabled={!input&&mode!=='uuid'} onClick={run}>{operations[mode]}</button>
      <button className="control" onClick={()=>{reset();setInput('')}}>Clear</button>
      <button className="control" disabled={!output} onClick={async()=>{
        try{await navigator.clipboard.writeText(output);setMessage('Copied.')}
        catch{setMessage('Select the result to copy it manually.')}
      }}>Copy result</button>
      <span role="status" className="text-sm text-muted">{message}</span>
    </div>
  </section>
}
