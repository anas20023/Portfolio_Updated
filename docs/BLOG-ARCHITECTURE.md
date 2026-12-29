# Blog architecture

## Editorial workflow

Use /admin/blog as the authenticated site owner. New articles default to DRAFT. Save a title and a unique slug to start. The editor suggests a slug from the title and accepts a custom lower-case hyphenated slug. Add an excerpt and Markdown body before publishing. Use level-two headings for the contents list. GitHub-flavored Markdown supports tables, fenced code with language names, links and images. The live article preview uses the browser's current form state. Save before navigating away.

Upload a PNG, JPEG, WebP or AVIF up to 5 MB through the owner-only ImageKit endpoint or use an HTTPS image URL. Supply alt text. Clear the URL to detach a cover. This leaves the original file in ImageKit so existing links survive. Only upload media suitable for a public URL, including when composing drafts.

Choose PUBLISHED to go live, DRAFT to withdraw, SCHEDULED with a future local date and time to queue, or ARCHIVED to retire. Archive preserves the post, its slug and original author. Restore by editing its status. The catalog links each slug to the analytics dashboard. Share and search actions use the consent-aware browser tracker. Search terms stay in the browser. A renamed slug starts a separate analytics series.

## Data and access

MongoDB stores BlogPost with a unique slug, owner user ID and display name, timestamps and references to one Category and multiple Tags. The site uses Better Auth user IDs. The original in-code publication list was empty. No seed runs on deploy. Category and Tag use their unique slug as the immutable string primary key. Save an article with a new topic to create it or use Categories and tags to create and relabel entries. Enter an existing slug to reuse it. The API upserts references before saving and provides no operation to delete referenced topics. MongoDB does not enforce foreign keys. A failed post write may leave an unused topic, which stays outside the public indexes.

Every /api/admin/blog operation checks the owner and sends private no-store responses. GET returns the editorial library, POST creates, PUT replaces by id, PATCH upserts a topic and DELETE with an id query archives. Zod validates inputs, publication prerequisites and HTTPS metadata. Public queries select published rows with publication dates and construct explicit public records. Markdown rendering ignores raw HTML, uses React Markdown's URL filtering and never evaluates MDX. JSON-LD escapes less-than signs. Public feeds, sitemap, topic pages, skills and site search all use the same publication filter.

The library and client-side search and pagination target a small portfolio. Public listing payloads exclude article bodies and diagrams. Move catalog filtering and pagination into indexed queries before growing to a large publication. Concurrent edits use last-write-wins semantics. Maintain database backups for revision recovery.

## Scheduled publishing

Set CRON_SECRET to an independent random secret of at least 32 characters in the app and scheduler. Keep it in a secret store. Configure a managed HTTPS scheduler to POST /api/cron/publish every minute with Authorization set to Bearer followed by a space and the secret. On a host with GET-only native cron, use a managed POST-capable scheduler. On a self-hosted server use a protected systemd timer or cron job with the environment supplied by the service manager.

```sh
curl --fail --silent --show-error --request POST \
  --header "Authorization: Bearer $CRON_SECRET" \
  "$SITE_ORIGIN/api/cron/publish"
```

Each invocation atomically claims up to 50 due SCHEDULED rows in timestamp order by changing their status to PUBLISHED. Updates set the actual publication date, clear the schedule and invalidate caches per post. Concurrent workers cannot publish the same pending row twice. A response with published equal to 50 may indicate a backlog. Monitor scheduler failures and application logs. Retry 503 responses. If invalidation failed after a successful write, resave the affected article or wait for ISR. Without a scheduler a queued article remains private.

See [ISR caching](ISR-CACHING.md) for route behavior and verification.
