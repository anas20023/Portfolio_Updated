import Link from 'next/link';

export const metadata = {title:'Affiliate disclosure'};

export default function Disclosure(){
  return <article className="wrap page max-w-2xl">
    <h1>Affiliate disclosure</h1>
    <div className="mt-8 space-y-5 leading-relaxed">
      <p>I may receive a commission if you buy through a link marked “Affiliate link”. The provider sets its terms, pricing and eligibility. Check the destination before purchasing.</p>
      <p>Affiliate links go directly to the provider and may include a referral identifier. The provider may record the referral under its own privacy policy. Portfolio click counts are collected only with analytics consent.</p>
      <p>Sponsored display ads, where enabled, are separate from editorial recommendations.</p>
      <Link className="underline" href="/privacy">Privacy and consent</Link>
    </div>
  </article>
}
