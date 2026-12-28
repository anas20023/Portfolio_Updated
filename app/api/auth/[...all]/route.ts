import { auth, authConfigured } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';

const handler = toNextJsHandler(auth.handler);
const publicPaths = new Set(['/api/auth/get-session', '/api/auth/sign-in/email', '/api/auth/sign-out']);

function route(request: Request) {
  if (!publicPaths.has(new URL(request.url).pathname)) return new Response(null, { status: 404 });
  if (!authConfigured) return Response.json({ message: 'Admin login is not configured.' }, { status: 503 });
  return request.method === 'POST' ? handler.POST(request) : handler.GET(request);
}

export { route as POST, route as GET };
