# Anas Ibn Belal • Portfolio

Next.js 16 App Router, TypeScript, React 19, Tailwind 4, Base UI, HeroUI, Mongoose and Better Auth. Use Node 22 and npm ci. Copy missing entries from .env.example into .env.local without overwriting existing credentials. Start with npm run dev. The public portfolio has local data fallbacks. MongoDB is required for writes. Use npm run seed:admin only to provision your owner account.

Before deployment run npm run typecheck, npm run lint, npm test and npm run build. Run npm start for a production smoke test. Set the public origin and Better Auth URL to the same HTTPS domain. Netlify configuration uses the Next plugin, Node 22 and .next. Keep the runtime server, ISR and API handlers enabled.

See [features](docs/FEATURES.md), [architecture](docs/ARCHITECTURE.md), [audit](docs/PORTFOLIO-AUDIT.md), [plan](docs/IMPLEMENTATION-PLAN.md), [verification](docs/TESTING.md) and [progress](docs/PROGRESS.md).

## Publishing and reporting

Start with the [28-step setup guide](docs/SETUP-GUIDE.md). The [blog CMS](docs/BLOG-ARCHITECTURE.md) uses [ISR](docs/ISR-CACHING.md). Configure [analytics](docs/ANALYTICS.md), [monitoring](docs/OBSERVABILITY.md) and [monetization](docs/MONETIZATION.md) independently. Review [security and privacy](docs/SECURITY-PRIVACY.md) before deployment.
