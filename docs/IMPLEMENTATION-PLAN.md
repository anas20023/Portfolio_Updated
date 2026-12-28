# Implementation plan

## Inventory and constraints

The App Router serves /, /about, /experience, /contact, /project and /project/[slug], plus legacy redirects and a private admin/CRM interface. MongoDB data loaders use typed local content as a fallback. Keep local Markdown, the current light and dark Geist design and server-only integrations. Extend the existing Ctrl/Cmd+K dialog. Keep page navigation short and group interactive tools under Explore. No destructive schema migration or external publication.

## Ordered acceptance gates

1. **P0 • Trust and reliability.** Restrict server operations to the configured owner, close signup, harden inputs and uploads, bound contact/assistant budgets, eliminate baseline lint failures, introduce repeatable tests. Confirm unauthenticated operations fail and missing configuration fails safely.
2. **P1 • Evidence and discovery.** Add /ask with streamable evidence and optional Gemini-assisted retrieval, /recruiter for local job evidence comparison, a searchable Markdown library with RSS and metadata, a searchable command palette, selected project case studies and linked skill evidence. Accept only attributable claims. No fit scores, invented articles or speculative service topology.
3. **P2 • Interactive tools.** Add /terminal with allowlisted commands and history, /lab with local simulations, /activity and /status with bounded server-side data access. Check keyboard control, no shell execution, numeric invariants, safe configured origins, honest missing-data behavior and cache limits.
4. **P3 • Evaluate additions.** Prefer public machine-readable portfolio data with OpenAPI and a printable recruiter view if useful. Avoid an offline cache for stale CMS data, tracking scripts, unsupported project histories and booking flows without owner configuration.

## Architecture and integration

Use server components and existing typed loaders, small client islands for interaction, Zod for boundaries and scoped CSS using current tokens. Use native fetch or Node HTTPS on approved providers. Rely on deterministic local matching when no model is configured. Use Node tests with tsx and headless Chrome for keyboard, viewport, theme and empty-state validation. Syntax highlighting is optional at runtime only when code is present. Do not send job descriptions to external providers without an explicit user action.

Environment groups include MONGODB_URI, BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_APP_URL, ADMIN_EMAIL and provisioning password, existing SMTP and ImageKit variables, optional GEMINI_API_KEY and GEMINI_MODEL, GITHUB_USERNAME, GITHUB_TOKEN, CODEFORCES_HANDLE, WAKATIME_API_KEY and PROJECT_HEALTH_ENDPOINTS. Keep keys out of the browser, logs and version control. Document exact formats in .env.example. Use per-process budgets plus deployment edge limits for multi-instance deployments.

## Verification

For each integrated phase run typecheck, ESLint, available tests and production build. Smoke-test routes, keyboard actions, themes and responsive widths using Chrome, including empty and unconfigured states. Keep write tests isolated from user data. Log failures, reruns and unverified external services in TESTING.md and PROGRESS.md.
