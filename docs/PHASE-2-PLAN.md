# Phase II plan

Reviewed Next 16.3.3, Netlify Node 22, MongoDB models, owner checks, CMS, rate limiter, typed local writing, admin navigation, sitemap and RSS. Cache Components are off. No existing analytics provider, advertising, durable article collection or enforced CSP. Preserve the working site and all existing records.

1. Extend the owner gate to page data, exclude private routes from indexing, validate origin and input. Add consent and minimal typed client events. Verify default-off and withdrawal.
2. Add isolated analytics and monitoring collections, short retention and private reporting. Avoid raw form content, URL queries and IP storage. Report missing provider data honestly. Test filters, summaries and unauthorized reads.
3. Replace static article indexes with author-managed MongoDB content. Use conventional ISR, published-only cached queries, tag and path invalidation and a protected scheduled publisher. Test draft exclusion, editing, archive, routing, RSS and sitemap against isolated records.
4. Support affiliate management, approval-gated ad slots, disclosures and local tools. Verify controls, links, no default ads and mobile usability.
5. Validate Next production output and document provider credentials, deployment, manual verification and limitations. No automated external account changes or publishing to the user's database. Reuse the existing theme, editor and icon set. Only introduce focused dependencies when platform primitives are inadequate.
