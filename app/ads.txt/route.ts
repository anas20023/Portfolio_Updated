import { ads, publisherPattern } from '@/lib/commerce';

export function GET() {
  const id = ads.client;
  return new Response(id && publisherPattern.test(id)
    ? 'google.com, ' + id.slice(3) + ', DIRECT, f08c47fec0942fa0\n'
    : '# No configured advertising seller.\n',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
