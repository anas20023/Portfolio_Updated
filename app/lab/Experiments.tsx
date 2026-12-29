'use client';
import {track} from '@/lib/analytics';

import { useState, type ReactNode } from 'react';
import { ArrowRight, Blocks, Gauge, Network, RotateCcw } from 'lucide-react';
import { distribute, limitTraffic, simulateCache } from '@/lib/lab';

const experiments = [
  { label: 'Rate limiting', icon: Gauge, Demo: RateLimit },
  { label: 'Load balancing', icon: Network, Demo: LoadBalancing },
  { label: 'Cache eviction', icon: Blocks, Demo: CacheEviction },
];

export function Experiments() {
  const [selected, select] = useState(0);
  const [revision, reset] = useState(0);
  const { Demo } = experiments[selected];
  return (
    <section className="mt-8">
      <div role="group" aria-label="Experiment" className="mb-5 flex flex-wrap gap-2">
        {experiments.map(({ label, icon: Symbol }, i) => (
          <button key={label} aria-pressed={selected === i} onClick={() => select(i)}
            className={'control min-h-11 ' + (selected === i ? 'primary' : '')}>
            <Symbol size={16} aria-hidden="true"/>{label}
          </button>
        ))}
        <button className="control ml-auto min-h-11" onClick={() => reset(revision + 1)}>
          <RotateCcw size={15} aria-hidden="true"/>Reset
        </button>
      </div>
      <Demo key={revision} />
    </section>
  );
}

function Simulation({ title, controls, result, children, explanation }: {
  title: string; controls: ReactNode; result: string; children: ReactNode; explanation: string;
}) {
  return (
    <>
      <div className="grid overflow-hidden rounded-xl border border-border bg-surface md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0 p-4 sm:p-7">
          <h2>{title}</h2>
          <div className="my-6">{children}</div>
          <p role="status" className="text-sm font-medium tabular-nums">{result}</p>
        </div>
        <div className="space-y-5 border-t border-border bg-surface-raised p-5 md:border-t-0 md:border-l">{controls}</div>
      </div>
      <div className="chapter">
        <h2>How it works</h2>
        <p className="max-w-prose leading-relaxed text-muted">{explanation}</p>
      </div>
    </>
  );
}

function Slider({ label, value, onChange, min = 1, max }: {
  label: string; value: number; onChange: (n: number) => void; min?: number; max: number;
}) {
  return (
    <label className="block text-sm font-medium">
      <span className="flex justify-between gap-3">{label}<span aria-hidden="true" className="tabular-nums">{value}</span></span>
      <input type="range" className="block h-11 w-full cursor-pointer accent-foreground" value={value}
        min={min} max={max} onChange={event => onChange(event.target.valueAsNumber)} />
    </label>
  );
}

function Algorithm({ first, second, alternate, onChange }: {
  first: string; second: string; alternate: boolean; onChange: (b: boolean) => void;
}) {
  return (
    <label className="block text-sm font-medium">
      Algorithm
      <select value={Number(alternate)} onChange={e => onChange(e.target.value === '1')}
        className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-base">
        <option value="0">{first}</option><option value="1">{second}</option>
      </select>
    </label>
  );
}

function RateLimit() {
  const [windowed, setWindowed] = useState(false);
  const [capacity, setCapacity] = useState(8);
  const [refill, setRefill] = useState(2);
  const [seconds, setSeconds] = useState(4);
  const [burst, setBurst] = useState(10);
  const traffic = [2, 3, burst, 4, 1, 2, burst, 1, 2, 2, burst, 3];
  const trace = limitTraffic(traffic, capacity, windowed ? 'window' : 'bucket', windowed ? seconds : refill);
  const accepted = trace.reduce((sum, row) => sum + row.accepted, 0);
  const total = traffic.reduce((sum, n) => sum + n, 0);
  return (
    <Simulation title="Can the API absorb a burst?"
      result={`${accepted} of ${total} requests accepted. ${total - accepted} rejected in 12 seconds.`}
      explanation={windowed
        ? 'The sliding window counts requests admitted in the last few seconds. When the oldest batch expires, those slots become available again. This keeps an API client within a rolling quota.'
        : 'The bucket starts full. Each request spends one token. At each second, tokens refill up to the capacity before requests arrive. This lets an API handle short bursts after idle periods while limiting sustained traffic.'}
      controls={<>
        <Algorithm first="Token bucket" second="Sliding window" alternate={windowed} onChange={setWindowed}/>
        <Slider label={windowed ? 'Window limit' : 'Bucket capacity'} value={capacity} onChange={setCapacity} max={20}/>
        {windowed
          ? <Slider label="Window in seconds" value={seconds} onChange={setSeconds} max={10}/>
          : <Slider label="Tokens per second" value={refill} onChange={setRefill} max={8}/>}
        <Slider label="Requests per burst" min={4} max={16} value={burst} onChange={setBurst}/>
      </>}>
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <span><span className="mr-1 inline-block size-2.5 bg-foreground"/>Accepted</span>
        <span><span className="mr-1 inline-block size-2.5 border border-dashed border-muted"/>Rejected</span>
      </div>
      <ol aria-label="Requests each second" className="flex gap-1 sm:gap-2">
        {trace.map(({accepted, rejected}, i) => (
          <li className="min-w-0 flex-1" key={i}>
            <span className="sr-only">Second {i+1}, {accepted} accepted, {rejected} rejected</span>
            <div aria-hidden="true" className="flex h-44 flex-col justify-end">
              {rejected > 0 && <div className="rounded-t-sm border border-dashed border-muted bg-default" style={{ height: rejected * 10 }} />}
              <div className="rounded-t-sm bg-foreground" style={{ height: accepted * 10 }}/>
            </div>
            <span aria-hidden="true" className="block border-t border-border pt-2 text-center text-xs text-muted">{i+1}</span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-center text-xs text-muted">Elapsed seconds</p>
    </Simulation>
  );
}

function LoadBalancing() {
  const [least, setLeast] = useState(false);
  const [workers, setWorkers] = useState(3);
  const [cost, setCost] = useState(5);
  const jobs = [cost, 1, 2, cost, 1, 1, cost, 2, 1, cost, 1, 2];
  const loads = distribute(jobs, workers, least ? 'least' : 'round');
  const other = distribute(jobs, workers, least ? 'round' : 'least');
  const scale = Math.max(...loads, ...other);
  return (
    <Simulation title="Which worker finishes last?"
      result={`All jobs finish in ${Math.max(...loads)} seconds. Switching to ${least ? 'round robin' : 'least pending work'} takes ${Math.max(...other)} seconds.`}
      explanation="All jobs arrive together. Each worker processes one job at a time. Round robin cycles through workers. Least pending work sends the next job to the shortest queue by duration, breaking ties by worker number. This can reduce waiting in batch processing when job costs are predictable."
      controls={<>
        <Algorithm first="Round robin" second="Least pending work" alternate={least} onChange={setLeast}/>
        <Slider label="Workers" min={2} max={6} value={workers} onChange={setWorkers}/>
        <Slider label="Long job in seconds" min={3} max={10} value={cost} onChange={setCost}/>
      </>}>
      <p className="mb-5 text-sm text-muted">Job lengths in seconds, in arrival order</p>
      <div className="mb-6 flex flex-wrap gap-1.5 font-mono text-sm" aria-label="Workload">
        {jobs.map((value, i) => <span key={i} className={'grid size-7 place-items-center rounded-md ' + (value === cost ? 'bg-foreground text-background' : 'bg-default')}>{value}</span>)}
      </div>
      <ol className="space-y-3">
        {loads.map((value,i) => (
          <li key={i} className="flex items-center gap-3 text-sm tabular-nums">
            Worker {i+1}
            <div aria-hidden="true" className="h-4 flex-1 overflow-hidden rounded bg-default">
              <div className="h-full rounded bg-foreground" style={{width: value / scale * 100 + '%'}}/>
            </div>
            <span className="w-10 text-right">{value} s</span>
          </li>
        ))}
      </ol>
    </Simulation>
  );
}

const requests = 'ABACDABEADEC'.split('');

function CacheEviction() {
  const [fifo, setFifo] = useState(false);
  const [size, setSize] = useState(3);
  const [step, setStep] = useState(5);
  const trace = simulateCache(requests.slice(0, step), size, fifo ? 'fifo' : 'lru');
  const { key, hit, slots, evicted } = trace[step-1];
  const hits = trace.filter(row => row.hit).length;
  return (
    <Simulation title="Which key gets evicted?"
      result={`Read ${key}. ${hit ? 'Cache hit' : 'Cache miss'}.${evicted ? ' Evicted ' + evicted + '.' : ''} ${hits} hits in ${step} reads.`}
      explanation="A hit means the requested value is already in memory. When a full cache misses, the leftmost key leaves. Least recently used moves a hit to the right, keeping popular data close. First in, first out keeps insertion order. Compare both when sizing an in-memory cache for repeated database lookups."
      controls={<>
        <Algorithm first="Least recently used" second="First in, first out" alternate={fifo} onChange={setFifo}/>
        <Slider label="Cache slots" min={2} max={5} value={size} onChange={setSize}/>
        <Slider label="Read number" max={requests.length} value={step} onChange={setStep}/>
        <button className="control primary min-h-11 w-full" onClick={() => {track('lab_experiment_started'); setStep(step === requests.length ? 1 : step+1)}}>
          {step === requests.length ? 'Start over' : 'Next read'}<ArrowRight size={16} aria-hidden="true"/>
        </button>
      </>}>
      <p className="mb-3 text-sm text-muted">Reads in order</p>
      <ol className="flex flex-wrap gap-1.5 font-mono text-sm">
        {requests.map((letter, i) => (
          <li key={i} aria-current={i+1 === step ? 'step' : undefined}
            className={'grid size-7 place-items-center rounded border border-border aria-current:bg-foreground aria-current:text-background ' + (i < step ? 'bg-default' : 'text-muted')}>
            {letter}
          </li>
        ))}
      </ol>
      <div className="mt-7 flex justify-between text-xs text-muted"><span>First to leave</span><span>{fifo ? 'Newest' : 'Most recent'}</span></div>
      <ol className="mt-2 flex gap-2" aria-label="Cache in eviction order">
        {Array.from({length: size}, (_,i) => (
          <li key={i} className="grid h-20 flex-1 place-items-center rounded-lg border border-border bg-surface-raised font-mono text-xl">
            {slots[i] ?? <span className="text-xs text-muted">Free</span>}
          </li>
        ))}
      </ol>
    </Simulation>
  );
}

