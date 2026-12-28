'use client';

import { useEffect, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { motion } from 'framer-motion';
import { ArrowUpRight, Search, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeSwitcher } from './ThemeSwitcher';
import { useTheme } from 'next-themes';
import { tools } from '@/lib/tools';
import { siteConfig } from '@/lib/constants';
import { Markdown } from '@/components/shared/Markdown';
import { stripMarkdown } from '@/lib/markdown';

const pages = [{ label: 'Home', href: '/' }, ...siteConfig.navItems];

export function Navbar({ name, resumeUrl }: { name: string; resumeUrl: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const {setTheme}=useTheme();
  const [entries,setEntries]=useState<{label:string;href:string;keywords:string}[]>([]);
  const [index,setIndex]=useState(0);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    if(!open || entries.length) return;
    const controller=new AbortController();
    fetch('/api/search',{signal:controller.signal}).then(async res=>{
      if(!res.ok) throw new Error();
      setEntries(await res.json());
      setFailed(false);
    }).catch(()=>{if(!controller.signal.aborted)setFailed(true)});
    return ()=>controller.abort();
  },[open,entries.length]);
  const matches: {label:string;href:string;keywords?:string}[] = [
    ...pages,...tools,{label:'Download resume',href:resumeUrl,keywords:'CV résumé'},
    ...['light','dark','system'].map(mode=>({label:'Theme · '+mode,href:'theme:'+mode})),...entries,
  ].filter(item=>(item.label+' '+('keywords' in item?item.keywords:'')).toLowerCase().includes(query.trim().toLowerCase()));
  const active = (href: string) => path === href || path.startsWith(href + '/');

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(value => !value);
        setQuery(''); setIndex(0);
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <nav aria-label="Primary" className="wrap flex h-16 items-center gap-2">
        <Link href="/" className="mr-4 flex min-w-0 items-center gap-2 font-semibold tracking-tight" aria-label={stripMarkdown(name) + ' home'}>
          <svg width="33" height="30" viewBox="0 0 36 30" aria-hidden="true" fill="currentColor">
            <path d="M0 28 14 2h7L7 28zm11 0L23 6l13 22h-8l-5-9-5 9Z"/>
          </svg>
          <span className="truncate md:hidden"><Markdown inline noLinks>{name}</Markdown></span>
        </Link>
        <div className="hidden gap-1 md:flex">
          {pages.map(({label, href}) => (
            <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
              className="relative isolate rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground aria-current:text-foreground">
              {active(href) && <motion.span layoutId="active-page" transition={{duration: .22}} className="absolute inset-0 -z-10 rounded-md bg-default" />}
              {label}
            </Link>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Dialog.Root open={open} onOpenChange={value => { setOpen(value); setQuery(''); setIndex(0); }}>
            <Dialog.Trigger className="control text-muted" aria-label="Open navigation">
              <Menu size={18} className="md:hidden" />
              <Search size={15} className="hidden md:block" />
              <span className="hidden text-sm lg:block">Jump to...</span>
              <kbd className="ml-2 hidden rounded border border-border bg-default px-1 text-xs md:block">Ctrl K</kbd>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/35 transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
              <Dialog.Popup className="panel fixed top-[12svh] left-1/2 z-50 max-h-[78svh] w-[min(28rem,92vw)] -translate-x-1/2 overflow-auto rounded-xl p-2">
                <Dialog.Title className="sr-only">Navigate portfolio</Dialog.Title>
                <div className="mb-1 flex items-center gap-3 border-b border-border px-2 pb-2">
                  <Search size={17} />
                  <input type="search" aria-label="Search pages and actions" role="combobox" aria-expanded="true" aria-controls="commands" aria-activedescendant={matches[index] ? "command-"+index : undefined} placeholder="Search projects, writing and actions" className="min-w-0 flex-1 py-2"
                    value={query} onChange={event => {setQuery(event.target.value);setIndex(0)}}
                    onKeyDown={event => {
                      if (!matches.length) return;
                      if (event.key === 'Enter') document.getElementById('command-'+index)?.click();
                      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        event.preventDefault();
                        const next=(index+(event.key==='ArrowDown'?1:-1)+matches.length)%matches.length;
                        setIndex(next);
                        document.getElementById('command-'+next)?.scrollIntoView({block:'nearest'});
                      }
                    }} />
                  <Dialog.Close aria-label="Close navigation" className="control"><X size={16}/></Dialog.Close>
                </div>
                <div id="commands" role="listbox" aria-label="Commands" className="max-h-[56svh] overflow-y-auto">
                  {matches.map(({href,label},i)=>{
                    const props={
                      role:'option', 'aria-selected':i===index,id:'command-'+i,
                      className:'flex w-full items-center justify-between rounded-md p-3 text-left text-sm hover:bg-default aria-selected:bg-default',
                    };
                    return href.startsWith('theme:')
                      ? <button key={href} {...props} onClick={()=>{setTheme(href.slice(6));setOpen(false)}}>{label}</button>
                      : <Link key={href} {...props} prefetch={false} href={href} download={href===resumeUrl||undefined} onClick={()=>setOpen(false)}>{label}<ArrowUpRight size={15}/></Link>
                  })}
                </div>
                {!matches.length && <p role="status" className="p-4 text-sm text-muted">No matches. Try a project name or topic.</p>}
                {failed && <p role="status">Search index unavailable. Navigation still works.</p>}
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
          <ThemeSwitcher />
        </div>
      </nav>
    </header>
  );
}
