# Portfolio setup guide

The repository contains the software. Provider accounts, DNS access, keys, billing and site approvals remain with the owner. Skip any optional service you do not want. The public site runs with fallback portfolio data. Blog writes, authentication and persistent metrics need MongoDB.

**Recommended order** — first complete 25, 26, 14, 15 and optionally 16. Test 17–18 locally. Review 24 and deploy with 27. Then do 4–6, 1–3, 7–10, 11–13, 19, 23 and finally 20–22. Rebuild after changing public variables and repeat the privacy checks before enabling any tracking or advertising.

## 1. Create a Google Analytics property

Open [Google Analytics](https://support.google.com/analytics/answer/9304153) with the owner account. In Admin choose Create, then Account if needed. Choose Create, Property, give it a recognizable name and set the reporting time zone and currency. Complete the business questions, select Web and enter the production HTTPS hostname. Keep test traffic in a separate property.

## 2. Connect the GA4 measurement ID

In Admin → Data collection and modification → Data streams, open the web stream. Copy the G- measurement ID to NEXT_PUBLIC_GA_ID. Turn off enhanced measurement, including browser history, form and site-search tracking. Review data redaction. The [Next.js script integration](https://nextjs.org/docs/app/guides/third-party-libraries) queues explicit [manual page views](https://developers.google.com/analytics/devguides/collection/ga4/views) so query strings and form inputs stay out of events. Avoid another GA tag in the host or tag manager. Rebuild, opt in using the footer, navigate twice and check Realtime for a single page_view per visit.

## 3. Events and conversions

Use a normal résumé download as a test. In Admin → Data display → Events find resume_download and click its star to [mark a key event](https://support.google.com/analytics/answer/13128484). Repeat for contact_submit if useful. Recent events can take time to appear. Check lib/events.ts for supported names. A button click does not prove a booking or purchase. Those events are reserved until a trusted confirmation source exists.

## 4. Verify Search Console

In [Search Console](https://support.google.com/webmasters/answer/9008080) open the property selector and Add property. Choose Domain and type the root domain without protocol or slash. Copy the TXT challenge. If you only control one URL prefix, choose that property type and the HTML tag method instead. Enter just its content token in GOOGLE_SITE_VERIFICATION, deploy and check the homepage source before Verify.

## 5. DNS TXT record

Open the authoritative DNS host, select the domain and choose DNS records → Add → TXT. Use @ or the blank apex name required by your host. Paste the entire google-site-verification value. Leave existing records intact. Save, check with `nslookup -type=TXT your-domain.example` and click Verify in Search Console when the value appears. Keep the record in place.

## 6. Submit and check indexing

Open /sitemap.xml on the public domain. Confirm absolute HTTPS URLs, published articles and no private routes. Under Indexing → [Sitemaps](https://support.google.com/webmasters/answer/7451001) submit the sitemap URL. Open URL inspection for one article, test the live URL and request indexing if appropriate. Inspect the selected canonical after crawling. Submission cannot guarantee inclusion in search results.

## 7. Create a Cloud project

In [Google Cloud Console](https://console.cloud.google.com/) open the project selector, create a project and select it. In APIs & Services → Library enable Google Analytics Data API and Google Search Console API. Check both under Enabled APIs. No Google Cloud project role is needed for the service account to read the two properties.

## 8. Create a service account

Go to IAM & Admin → Service Accounts → Create service account. Give it a reporting name, omit broad project roles, then select the account → Keys → Add key → [Create new key](https://cloud.google.com/iam/docs/keys-create-delete) → JSON if organization policy allows. Store client_email as GOOGLE_CLIENT_EMAIL and private_key as GOOGLE_PRIVATE_KEY in server secrets. Preserve line breaks or literal backslash-n sequences. Keep the JSON outside the repository. Replace and revoke compromised keys immediately.

## 9. GA4 Data API

In Analytics Admin → Property access management grant the service account email Viewer. Copy the numeric ID from Property details into GOOGLE_ANALYTICS_PROPERTY_ID. This differs from the G- stream ID. Restart and open /admin/analytics with a date range containing traffic. Compare against the same property and dates. See the [Data API quickstart](https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart-client-libraries).

## 10. Search Console API

In the verified property open Settings → Users and permissions → Add user. Grant the service account restricted read access. Set GOOGLE_SEARCH_CONSOLE_SITE_URL to the exact property identifier, for example sc-domain:example.com or https://example.com/ for URL prefix. Compare clicks, impressions and queries with the Performance report after processing. Check [API permissions and property syntax](https://developers.google.com/webmaster-tools/v1/api_reference_index) if unavailable.

## 11. Microsoft Clarity

In [Clarity](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-setup) create a project for the public site. Open Settings → Setup and copy the project ID into NEXT_PUBLIC_CLARITY_PROJECT_ID. Set [masking](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-masking) to Strict. Review [consent settings](https://learn.microsoft.com/en-us/clarity/setup-and-installation/consent-mode). After a production rebuild, opt in to recordings, visit About and Experience, and check masked replays and heatmaps. Navigate to Contact and verify recording stops. Leave the ID blank until verified in a controlled environment.

## 12. Hosting analytics

The supplied Netlify deployment uses local Web Vitals and server metrics. No extra beacon is needed. If moving to Cloudflare, open [Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/), add the domain and review beacon placement. If moving to Vercel, review [Web Analytics](https://vercel.com/docs/analytics/quickstart) and Speed Insights in the project. Automatic injection can bypass site preferences. Keep it off unless separately integrated with consent and tested for duplicate views.

## 13. Error monitoring

Sentry is not installed. No DSN is required. Enable METRICS_ENABLED with MongoDB, check /admin/monitoring after real requests and use the request ID to correlate failures with host logs. See [Observability](OBSERVABILITY.md) for coverage and pricing limitations.

## 14. Database and CMS

Back up existing data. In MongoDB Atlas create a database user with readWrite on the portfolio database. Permit access from your app’s network and trusted workstation. Copy the application connection string from Connect → Drivers into MONGODB_URI with the database name included. Use separate databases per environment. Mongoose creates additive collections and indexes on first use. Verify a unique post slug, status and schedule indexes and the metrics TTL index if auto-indexing is disabled. Existing project and profile records stay in place. See [Blog architecture](BLOG-ARCHITECTURE.md).

## 15. Provision the owner

Set BETTER_AUTH_URL, NEXT_PUBLIC_APP_URL and NEXT_PUBLIC_SITE_URL to one origin. Generate a secret using `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` and save it as BETTER_AUTH_SECRET. Set ADMIN_EMAIL to the owner. For a new owner only, supply a temporary ADMIN_PASSWORD of at least 14 characters and optional ADMIN_NAME. Run `npm run seed:admin` once against the intended database and remove ADMIN_PASSWORD from the environment. Sign in at /admin/login. Public signup is disabled.

## 16. Blog images

In ImageKit open Developer options → [API keys](https://imagekit.io/docs/api-keys). Save IMAGEKIT_PRIVATE_KEY on the server. Restart and upload a small JPEG, PNG, WebP or AVIF in the editor. Use a file below 5 MB and any lower host limit. Confirm the URL and add descriptive alt text. A public HTTPS image URL also works without storage credentials.

## 17. Write and publish

Open /admin/blog, create a post and set a title, unique lower-case slug, category and tags. Add a short excerpt and Markdown body. Save as draft, check the preview and confirm anonymous visitors cannot see the body. Review links, headings, image descriptions and search metadata. Set Published and save. Check the public article, then edit and save again. Switch back to Draft to remove public access. Archive retains the record. Keep external backups for revision history.

## 18. Test ISR

Set BLOG_REVALIDATE_SECONDS to 300 for the data cache. Run `npm run build` then `npm start` against the same database. Request the same public article twice and inspect x-nextjs-cache on the local server. A repeated request should show HIT. Change a heading and save. The next visit should show the new text without a deploy. Check /blog, /rss.xml and /sitemap.xml again after unpublishing. See [Next.js ISR](https://nextjs.org/docs/app/guides/incremental-static-regeneration) and [cache design](ISR-CACHING.md).

## 19. Schedule publication

Generate a separate random secret of at least 32 characters as in chapter 15. Set CRON_SECRET and NEXT_PUBLIC_SITE_URL for Netlify Functions and the Next runtime. Deploy. The included [scheduled function](https://docs.netlify.com/build/functions/scheduled-functions/) calls POST /api/cron/publish every five minutes on the published deploy. Elsewhere schedule the same HTTPS POST with Authorization set to Bearer followed by a space and the secret. Never put it in the URL. Schedule a post a few minutes ahead, check your time zone, then check function logs and the feed after the next run. A second run should skip it.

## 20. Apply to AdSense

Use the owner account to open [AdSense Sites](https://support.google.com/adsense/answer/12131223). Complete payment details, add the production domain and select an offered ownership verification method. Use the ads.txt method when offered. Keep both flags false. Ensure original published articles and policy links are accessible before requesting review.

## 21. Verify ads.txt

Copy the public ca-pub- identifier into NEXT_PUBLIC_ADSENSE_CLIENT_ID. Rebuild. Open /ads.txt and compare the pub- seller ID to the [Google instructions](https://support.google.com/adsense/answer/7532444). Without an ID the route returns a comment. Confirm the deployed hostname serves plain text without login, then request verification in Sites.

## 22. Activate only after approval

Wait for Ready status. In Ads → By ad unit create a display unit and copy its ten-digit data-ad-slot into NEXT_PUBLIC_ADSENSE_SLOT_ID. Leave Auto ads disabled. Complete chapter 24. Only then set NEXT_PUBLIC_ADSENSE_APPROVED and NEXT_PUBLIC_ADSENSE_ENABLED to true and rebuild. Review the placement on a published article without clicking ads. Disable the enabled flag and rebuild to roll back. See [Monetization](MONETIZATION.md).

## 23. Affiliate resources

At /admin/monetization add the provider, display name, explanation and approved HTTPS referral URL. Review it before activation. Specify an article slug for article-only placement or leave blank for /resources. Verify the disclosure, then check the date range and CSV export. Clicks cannot establish sales. Revenue needs a verified partner feed.

## 24. Privacy and consent

Review /privacy and /affiliate-disclosure against your actual providers, contact retention and audience. Set provider retention in each account. Confirm no vendor requests in a clean browser, enable one preference at a time and revoke it. The built-in settings are not a certified consent platform. Keep ads off wherever [Google requires a certified CMP](https://support.google.com/adsense/answer/13554116) until one is installed and its signals verified. Check masking, external scripts and third-party cookies on a staging property.

## 25. Environment configuration

Copy .env.example to .env.local only for a new setup. For existing installations add missing keys individually. NEXT_PUBLIC_ values are readable by visitors and embedded at build time. The verification token becomes public metadata. Set site and app origins without trailing slashes, plus BETTER_AUTH_URL. Keep the database, auth secret, owner email, AI, mail, upload, cron, service account and reporting settings server-side. Optional flags default off. Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM and NOTIFICATION_RECEIVER_EMAIL for email delivery. See [Features](FEATURES.md) for optional portfolio integrations. Never put secrets in Git or browser code.

## 26. Run locally

Install Node 22. In the repository run `npm ci`, then `npm run dev`. Open http://localhost:3000 and confirm project navigation, Explore, footer links and theme switching. Browser tracking and advertising are disabled in development. For production checks stop that server first, run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and `npm start`. Use a disposable database for write tests.

## 27. Deploy to production

In Netlify import the GitHub repository or select the existing project. Review the branch in a deploy preview with isolated credentials first. Under Project configuration → Environment variables supply the production values for builds and functions. Keep secrets out of untrusted previews. Use the existing netlify.toml, Node 22, npm run build and .next with the Next adapter. Deploy the reviewed commit to your selected production branch. Confirm HTTPS and consistent origins, sign in, verify a published article, RSS and sitemap, and inspect function logs. Keep a known-good deploy and database backup for rollback.

## 28. Troubleshooting

- Login loops or 403 responses usually indicate mismatched origins, invalid owner email or stale cookies. Check all three URLs and sign in again.
- For a failed write, check database connectivity, user permissions, unique slugs and validation messages. Do not rerun the owner seed as a general repair.
- For stale articles, check the post status, deployed database and adapter logs. Verify the scheduler's secret and published deployment. See [ISR checks](ISR-CACHING.md).
- Empty reports can mean disabled flags, no consent or an empty date range. For unavailable providers check API activation, service account grants, key line breaks and property identifiers.
- If uploads fail, check file type, size, host limits and ImageKit key. For missing ads, verify site approval, unit ID, flags, consent and browser blocking. Never generate artificial impressions.
