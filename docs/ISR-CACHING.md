# Public blog caching

This project uses the conventional Next.js 16 App Router cache configuration with Cache Components disabled. Blog route segments use static rendering and a literal 300-second revalidation interval. At build time generateStaticParams enumerates published slugs and the categories and tags represented by those posts. With dynamicParams enabled, new paths render on the next request without a rebuild. Missing articles and empty topics return 404. RSS also has a 300-second fallback.

lib/blog.ts wraps the MongoDB reads with React cache for request deduplication and Next unstable_cache for persistence. BLOG_REVALIDATE_SECONDS controls the data interval, default 300 and clamped to 1–86400. Segment revalidation uses a literal because route configuration is statically analyzed. Regeneration is request-driven. A time-expired entry can be served once while background work runs. Database listing failures log a warning and yield an empty list. Direct article read errors propagate instead of becoming permanent missing articles.

## Invalidation

Writes expire the shared blog:list tag and affected blog:post:slug, blog:category:slug and blog:tag:slug tags with revalidateTag and expire set to zero. Metadata relabeling also expires blog:posts. Both previous and next post values participate in invalidation. revalidatePath marks listing, detail, related topic URLs, RSS, sitemap, search and skills for regeneration. The blog subtree is invalidated to refresh related links. After a rename the previous path returns 404. Configure a permanent redirect at the host for an established external URL only if its previous slug will remain reserved.

Only published data enters the public pages. The server render reads no session cookies. Engagement, ads and social sharing run separately on the client. The owner API uses fresh authenticated reads and no-store. There is no public draft preview URL.

Use a shared Next cache and coordinated invalidation on multi-instance self-hosted deployments. Avoid independent CDN HTML caching that outlives Next's invalidation. Previously delivered pages may remain visible in an open browser until refreshed.

## Production smoke check

1. Point a production build at a disposable database. Start it and request /blog twice, inspecting cache headers where the host exposes them.
2. Save a private draft. Check that its route returns 404 and its slug is absent from sitemap, RSS and search.
3. Publish it. Verify the article, category, tag, RSS and sitemap become available after fresh requests without a rebuild. Inspect canonical metadata, structured data and rendered code.
4. Change its title, slug and topics. Verify the old path and unused topic paths return 404. Check the updated feed and related links.
5. Archive and verify removal. Schedule a future publication. Confirm unauthorized scheduler calls return 401. Invoke the scheduler twice after the due time and confirm one publication.
6. Run the unit suite with npm test. Development mode alone does not verify production cache behavior.
