import { headers } from 'next/headers';
import { auth, authConfigured, authDb } from './auth';

export async function checkAdmin(requestHeaders?: Headers) {
  if (!authConfigured) return null;
  const h = requestHeaders ?? await headers();
  const origin = h.get('origin');
  if (origin && origin !== new URL(process.env.BETTER_AUTH_URL || 'http://localhost:3000').origin) return null;
  const session = await auth.api.getSession({ headers: h });
  if (session?.user.role !== 'admin' || session.user.banned) return null;
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (owner) return session.user.email.toLowerCase() === owner ? session : null;
  // Compatibility for a previously provisioned single-owner database.
  const admins = await authDb.collection('user').find({ role: 'admin' }, { projection: { _id: 1 } }).limit(2).toArray();
  return admins.length === 1 && String(admins[0]._id) === session.user.id ? session : null;
}
