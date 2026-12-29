import {PrivacyControls} from '@/components/PrivacyControls';
import Link from 'next/link';
export const metadata={title:'Privacy'};
export default function Privacy(){
  return <div className="wrap page">
    <h1>Privacy</h1>
    <div className="mt-6 max-w-2xl space-y-5 leading-7">
      <p>Optional tracking and ads start off. Change your choices for this browser at any time. Saving reloads the page and turning analytics off removes this site’s visitor and session identifiers.</p>
      <div className="control primary"><PrivacyControls/></div>
      <h2>Using this site</h2>
      <p>Contact submissions go to the site owner and may be stored as leads and delivered by email for follow-up. Use the <Link className="underline" href="/contact">contact form</Link> to request access or deletion. Avoid sending sensitive information.</p>
      <p>Developer tools run locally. If you choose Gemini assistance, submitted text goes to Google for processing. Administrator sign-in uses essential session cookies. Hosting providers may log requests for reliability and security.</p>
      <h2>Optional measurements</h2>
      <p>With analytics enabled, the site can measure page paths, interactions, referrals, device information, approximate country and performance using random browser and tab identifiers. Google Analytics may also receive events. First-party metrics and server performance records expire after 90 days. Operational records include request time, status and token counts.</p>
      <p>With recordings enabled, Microsoft Clarity may record masked interactions on About and Experience. Provider cookies and previously collected data follow each provider’s retention settings. Clear site data in your browser to remove stored cookies and preferences.</p>
      <h2>Advertising and links</h2>
      <p>If enabled with your permission, Google AdSense may use cookies and device data to deliver and measure ads. See <a className="underline" href="https://policies.google.com/technologies/partner-sites">how Google uses data</a> and the <Link href="/affiliate-disclosure" className="underline">affiliate disclosure</Link>.</p>
    </div>
  </div>;
}
