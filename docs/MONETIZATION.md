# Monetization and developer tools

## Start with advertising disabled

Leave both flags false during development, staging and site review. The publisher ID and slot ID are public identifiers. Keep any reporting credentials on the server.

```dotenv
NEXT_PUBLIC_ADSENSE_CLIENT_ID=
NEXT_PUBLIC_ADSENSE_SLOT_ID=
NEXT_PUBLIC_ADSENSE_APPROVED=false
NEXT_PUBLIC_ADSENSE_ENABLED=false
```

1. Enter your own AdSense client ID (`ca-pub-` followed by 16 digits). Rebuild and deploy. Verify the direct Google seller line at `/ads.txt` against [Google's ads.txt setup](https://support.google.com/adsense/answer/7532444). With no valid client ID the endpoint returns only a comment.
2. Confirm account and site approval in AdSense. Create a responsive display unit, enter its ten-digit slot ID and **leave Auto ads off**. The component uses [responsive sizing](https://support.google.com/adsense/answer/9183363) with reserved heights of 100, 60 and 90 pixels for narrow, medium and wide screens.
3. Review [Google's consent requirements](https://support.google.com/adsense/answer/13554116) for your audience. The site preference gates ad loading. Where a Google-certified CMP is required, keep advertising disabled until you integrate one and verify the consent signals. Check provider domains against your deployment's content security policy.
4. Once approved and compliant, set both flags true and rebuild the production site. Only published article detail pages with ad consent can request a unit. The homepage, tools, previews, admin, authentication, résumé and contact pages have no placements. For a rollback set the enabled flag false, rebuild and redeploy.
5. Never click live ads, automate ad views or ask readers to click. Verify layout with advertising disabled and use the unit tests for the approval and route checks.

## Publish a resource

Sign in as the owner at `/admin/monetization`. Add a name, provider, HTTPS destination and a brief description. Leave the article slug empty to publish on `/resources`. Enter a published article's slug to restrict the placement to that article. Check the destination and program terms manually before ticking Active. Validation parses URLs without making any outbound requests. Links open directly with sponsored, nofollow, noopener and noreferrer attributes. The commission disclosure appears above links and at `/affiliate-disclosure`.

Deactivate discontinued links to keep their reporting labels. Deleting a link removes its row from the report. Previously recorded aggregate events may remain until their retention period ends.

## Interpret the dashboard

Enable server metrics with `METRICS_ENABLED=true`. Production analytics consent is also required. Compare the last 7, 30 or 45 days with the preceding period. Export the displayed links' IDs, placements and recorded click totals as CSV. Browser blocking, consent and data retention can reduce totals. Clicks indicate interest only.

There is no connected revenue feed. Use AdSense reports for impressions, page RPM and estimated earnings, which may change. Use each provider's statements for finalized revenue after adjustments and its payment ledger for actual payouts. Verify conversions and product sales with the provider before attributing revenue. The portfolio leaves these figures unavailable.

## Local tools

The engineering lab covers rate limiting, scheduling and caching. The separate `/tools` workbench handles small JSON fixtures, URL components, Base64 UTF-8 text and v4 UUIDs. Inputs remain in the browser and have a 100,000-character limit. Consented usage events identify only the operation. Session replay is excluded. There are no ad placements on this page.

Run `npx tsx --test tests/commerce.test.ts` to check URL validation, placement rules, data transformations and malformed input handling.
