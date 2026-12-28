import type { Metadata } from 'next';
import { Experiments } from './Experiments';

export const metadata: Metadata = {
  title: 'Engineering Lab',
  description: 'Experiment with rate limits, load balancing and cache eviction in your browser.',
};

export default function LabPage() {
  return (
    <div className="wrap page">
      <h1>Engineering Lab</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">
        Change a setting and compare how two algorithms handle the same inputs. All three simulations run locally in your browser.
      </p>
      <Experiments />
    </div>
  );
}

