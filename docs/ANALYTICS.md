# Portfolio analytics

The owner can open `/admin/analytics` or follow an article's analytics link to filter one public slug. The browser requests fresh reports from an owner-checked, private, uncached API. Requests for reports never modify published content or invalidate ISR.

## First-party collection

1. Configure the canonical HTTPS origin in `NEXT_PUBLIC_SITE_URL` or `NEXT_PUBLIC_APP_URL`. Set the server-only `MONGODB_URI` and `METRICS_ENABLED=true` on the production deployment. Leave the flag off in preview environments.
2. Check MongoDB indexes on `portfoliometrics`. The schema declares a sparse unique event ID, a compound event/time index and a 90-day TTL on time. If production disables automatic index creation, provision these indexes before enabling ingestion. TTL deletion runs asynchronously.
3. In a clean browser, decline analytics and confirm that no events reach `/api/events`. Grant analytics and visit a public article once. Expect a page view and a separate article view, each once. Check the owner report and confirm that consent withdrawal stops new browser events.
4. Test admin access signed out. Both report APIs should return 401 with no private results. CSV files contain owner-only aggregate data. Keep downloads private.

The frontend uses a random browser identifier and a tab session identifier. Revocation clears local analytics identifiers. The event API requires explicit consent, an allowed public path, UUIDs, recognized events, same-origin JSON up to 2 KiB and a rate limit. Repeated event IDs collapse via the unique index. These checks reduce noise. Public clients can still spoof events, so counts cannot establish payment, commission or booking. The endpoint rejects purchase and booking events, private paths, raw query strings and unknown properties. It stores coarse browser/device groups, referrer hostname and optional Vercel country code, excluding the raw user agent and IP.

## Reading the dashboard

The default range is seven inclusive UTC calendar days. Select up to 31 days and compare with the immediately preceding equal period. Today's totals are partial. For bounded queries, over 50,000 records across both periods require narrowing the range. A new visitor is one without an earlier retained page view in the same scope. Resetting storage, deleting records or changing browsers affects recognition. Active visitors have activity in the final five minutes of the period. Landing pages and sources use the first observed view in each session within the filter. Mean engagement divides collected engagement seconds by sessions. Top lists show at most 20 items. Article metrics use the current path, so a renamed slug has a separate history.

## Optional Google reports

Use a dedicated Google Cloud service account. Enable the Google Analytics Data API and Search Console API and grant the service account read access to the intended properties. Set `GOOGLE_CLIENT_EMAIL` and `GOOGLE_PRIVATE_KEY` in the server secret store. PEM keys may use escaped newlines. Never expose either variable in public scripts. Rotate and revoke unused keys.

- For [GA4 reports](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport), set the numeric `GOOGLE_ANALYTICS_PROPERTY_ID`. The browser tag uses a separate `NEXT_PUBLIC_GA_ID` measurement ID. GA4 uses its configured time zone.
- For [Search Console reports](https://developers.google.com/webmaster-tools/v1/searchanalytics/query), set `GOOGLE_SEARCH_CONSOLE_SITE_URL` exactly as verified, including a URL prefix with trailing slash or a domain property such as `sc-domain:example.org`. Set the canonical origin for article-level filtering. Reports use Pacific dates. Inspect clicks, impressions, click-through rate, average position, top queries and pages. Reporting delays and privacy thresholds can limit results.

Provider totals are independent of first-party totals. Do not add them together. If a provider is unavailable, verify the API, credentials, read permissions, property identifier and quota. Disconnect by removing its configuration. Advertising revenue by article remains unavailable without validated attribution.
