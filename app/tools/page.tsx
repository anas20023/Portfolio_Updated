import Link from 'next/link';
import { Workbench } from './Workbench';

export const metadata = {title:'Developer tools', description:'Validate JSON, encode URLs and Base64 text, or generate UUIDs locally in your browser.'};

export default function Tools(){
  return <div className="wrap page">
    <h1>Developer tools</h1>
    <p className="my-5 text-muted">Everything runs in this tab. Inputs and results stay in memory until you clear them or leave.</p>
    <Workbench/>
    <section className="mt-12 grid gap-6 border-t border-border pt-8 md:grid-cols-2">
      <div><h2>Inspect JSON</h2><p className="mt-2 text-muted">Format API responses for review or minify fixtures. Both check syntax. JavaScript may round large numbers and keep only the last duplicate key. Use strings for long IDs.</p></div>
      <div><h2>Build URL parameters</h2><p className="mt-2 text-muted">Encode one value at a time. For example, an ampersand in a search term becomes %26 so it stays inside the value. Decoding leaves literal plus signs intact.</p></div>
      <div><h2>Transport text</h2><p className="mt-2 text-muted">Base64 represents UTF-8 text using ASCII characters. Anyone can decode it. Keep secrets out of test data.</p></div>
      <div><h2>Generate test IDs</h2><p className="mt-2 text-muted">Generate a random version 4 UUID over HTTPS or localhost. Use it as an opaque identifier in a database fixture or a request trace.</p></div>
    </section>
    <Link href="/lab" className="control mt-8">Explore the engineering lab</Link>
  </div>
}
