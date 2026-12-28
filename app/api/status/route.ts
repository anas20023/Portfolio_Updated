import { getStatus } from '@/lib/dashboard/status';
import { allowRequest } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export async function GET(request: Request) {
  if (!allowRequest(request, 'status', 30)) {
    return Response.json({ error: 'Please wait a minute before refreshing.' }, {
      status: 429, headers: { 'Retry-After': '60' },
    });
  }
  return Response.json(await getStatus(), { headers: { 'Cache-Control': 'no-store' } });
}
