# Application monitoring

Open `/admin/monitoring` as the owner. Enable stored measurements as described in [Analytics](ANALYTICS.md). Operational HTTP timing and server exceptions use the deployment flag independently of browser consent. Client errors and Core Web Vitals depend on browser analytics permission and browser support.

## Coverage and interpretation

- Route handlers wrapped with `observe` record a constant route name, HTTP response status, random correlation ID and elapsed milliseconds to response headers. Streaming body duration is excluded. Search counts cache regeneration only. Static cache hits, CDN traffic, the analytics endpoints and unwrapped handlers are outside these counts. Consult hosting logs for full request volume.
- API error rate is the fraction of observed requests returning 5xx. Latency uses nearest-rank p50, p95 and p99. Browser LCP and INP use milliseconds and CLS is unitless. All three use p75. Missing samples remain unavailable.
- The instance panel shows process lifetime and elapsed database read time for the report request after connecting. These values do not measure fleet uptime or all database queries. Configure `PROJECT_HEALTH_ENDPOINTS` for the existing HTTPS health checker. Service checks count 2xx and 3xx responses as successful. At most 24 samples persist per process, refreshed on demand with a one-minute cache. A restart clears this window. Use an independent scheduled uptime probe for continuous outage detection.
- Node request exceptions and API 5xx responses emit structured logs with opaque IDs and route names. Match the response's `x-request-id` where available to the recent error list. Exception notifications and HTTP errors can overlap. The hook excludes request bodies, query strings, stack traces and raw exception messages. Restrict access to platform logs and configure a short retention window independently of MongoDB's 90-day TTL.
- After-response writes are best effort. Missing events during provider outages or instance termination are possible. Compare platform logs with the dashboard before making availability claims.

## Optional Gemini estimates

The assistant records the last available stream usage metadata. Input uses prompt token count. Output includes thinking and other non-prompt tokens derived from the total. Missing metadata stays unavailable. Prompts, uploaded content and answers never enter this collection.

For a flat text-token tariff, verify the exact model and tier on the [official Gemini pricing page](https://ai.google.dev/gemini-api/docs/pricing) against the billing account. Set server-only `GEMINI_VERIFIED_RATES_JSON` to a JSON object with the following fields.

| Field | Value |
| --- | --- |
| model | Exact GEMINI_MODEL |
| inputPerMillionUsd | Verified numeric USD per million text input tokens |
| outputPerMillionUsd | Verified numeric USD per million output tokens including thinking |
| verifiedOn | UTC date of your price check in YYYY-MM-DD form |

Rates expire after 30 days. Each measured stream records its estimate at ingestion time. A period with missing rates or token counts displays unavailable. Leave unset for unknown, variable, non-text or unsupported tariffs. Estimates do not account for failed requests before streaming, credits, minimums, caching, taxes or separate tool charges. Use provider invoices for actual spending.

## Operational checks

Run `npm test` to exercise date handling, percentiles, event validation, cost calculation and export escaping without production data. On a staging deployment with isolated credentials, verify owner access, exercise a public API, and compare its response ID against private telemetry. If reports remain empty check deployment flags, database indexes, browser consent and the selected UTC range.

Sentry would provide grouped stack traces and release attribution but adds external error processing and redaction requirements. OpenTelemetry would improve distributed tracing but requires an exporter, sampling policy and operational backend. Neither ships by default for this single application. Reassess if multiple services or incident volume warrant those costs.
