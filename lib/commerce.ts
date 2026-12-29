import { z } from 'zod';

export const publisherPattern = /^ca-pub-\d{16}$/;
export function adApproved(config: {client?:string; slot?:string; approved?:string; enabled?:string}, path: string) {
  return config.enabled === 'true' && config.approved === 'true' &&
    publisherPattern.test(config.client ?? '') && /^\d{10}$/.test(config.slot ?? '') &&
    /^\/blog\/[a-z0-9-]+\/?$/.test(path) && !/^\/blog\/(?:preview|category|tag)\/?$/.test(path);
}

export const ads = {
  client: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID,
  slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID,
  approved: process.env.NEXT_PUBLIC_ADSENSE_APPROVED,
  enabled: process.env.NEXT_PUBLIC_ADSENSE_ENABLED,
};

const destination = z.string().trim().max(2048).url().refine(value => {
  if (!URL.canParse(value) || /[\s\\]/.test(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
    /^[a-z0-9.-]+\.[a-z]{2,63}$/.test(url.hostname) &&
    !/\.(local|internal|lan|localhost|home)$/.test(url.hostname);
}, 'Use an HTTPS URL with a public domain name and no embedded credentials.');

export const affiliateInput = z.object({
  name: z.string().trim().min(1).max(100),
  provider: z.string().trim().min(1).max(80),
  url: destination,
  description: z.string().trim().min(1).max(500),
  article: z.string().trim().max(120).regex(/^(?:[a-z0-9]+(?:-[a-z0-9]+)*)?$/, 'Use the article slug, without /blog/.'),
  active: z.boolean(),
}).strict();
export type Affiliate = z.infer<typeof affiliateInput>;
export type Resource = Affiliate & {id:string};
