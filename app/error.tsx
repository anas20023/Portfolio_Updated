'use client';
import Link from 'next/link';
export default function PageError({reset}:{reset:()=>void}){
  return <section className="wrap page" role="alert">
    <h1>Unable to load this page</h1>
    <p className="my-5 text-muted">Try again or return to the portfolio.</p>
    <button onClick={reset} className="control primary">Try again</button> <Link href="/" className="control">Home</Link>
  </section>
}
