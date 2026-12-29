import {redirect} from 'next/navigation';
import Link from 'next/link';
import {checkAdmin} from '@/lib/owner';
import {readResources} from '@/lib/resources';
import {affiliateClicks,metricsEnabled} from '@/lib/metrics-store';
import {adApproved,ads} from '@/lib/commerce';
import {Manager} from './Manager';

export const dynamic = 'force-dynamic';
export const metadata = {title:'Monetization',robots:{index:false,follow:false}};

export default async function Monetization({searchParams}:{searchParams:Promise<{days?:string}>}){
  if(!await checkAdmin()) redirect('/admin/login');
  const days=Number((await searchParams).days);
  const range=[7,30,45].includes(days)?days:30;
  const now=new Date();
  const from=new Date(+now-range*86400000);
  const compareFrom=new Date(+from-range*86400000);
  const [links,counts]=await Promise.all([
    readResources().catch(()=>null),
    metricsEnabled()?Promise.all([affiliateClicks(from,now),affiliateClicks(compareFrom,from)]).catch(()=>null):null,
  ]);
  const totals=counts?.map(rows=>rows.reduce((total,row)=>total+row.count,0));

  return <div className="space-y-7">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-2xl font-semibold">Monetization</h2>
      <nav className="flex gap-1" aria-label="Reporting period">
        {[7,30,45].map(n=><Link key={n} href={'?days='+n} aria-current={range===n?'page':undefined}
          className={'control '+(range===n?'primary':'')}>{n} days</Link>)}
      </nav>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <section className="rounded-xl border border-border bg-surface p-5">
        <h3 className="text-sm font-medium">Recorded affiliate clicks</h3>
        <p className="my-2 text-2xl font-semibold">{totals?.[0]??'Unavailable'}</p>
        <p className="text-sm text-muted">{totals ? 'Previous '+range+' days: '+totals[1]+'. Only consented clicks are counted.' :
          metricsEnabled()?'Click history could not be loaded.':'Enable production metrics to collect consented clicks.'}</p>
      </section>
      <section className="rounded-xl border border-border bg-surface p-5">
        <h3 className="text-sm font-medium">AdSense configuration</h3>
        <p className="my-2 text-2xl font-semibold">{process.env.NODE_ENV==='production'&&adApproved(ads,'/blog/article')?'Consent required':'Disabled'}</p>
        <p className="text-sm text-muted">Ad impressions, estimated earnings and page RPM require <a className="underline" href="https://adsense.google.com/">AdSense reports</a>.</p>
      </section>
    </div>
    <p className="text-sm text-muted">No connected sources for verified affiliate conversions, product sales, finalized revenue or payout history. Check each provider’s statements separately.</p>
    <p className="text-xs text-muted">Updated {now.toISOString().slice(0,16).replace('T',' ')} UTC</p>
    {links ? <Manager links={links} days={range} current={counts?.[0]} previous={counts?.[1]}/> :
      <p role="alert">Unable to load affiliate links. Check MongoDB and reload the page.</p>}
  </div>
}
