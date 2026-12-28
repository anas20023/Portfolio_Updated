import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd(), true);

async function seedAdmin() {
  const { auth, authConfigured, authDb } = await import('../lib/auth');
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!authConfigured || !email || !password || password.length < 14) {
    throw new Error('Set BETTER_AUTH_SECRET (32+ characters), ADMIN_EMAIL and ADMIN_PASSWORD (14+ characters).');
  }
  const existing = await authDb.collection('user').findOne({ email }, { projection: { role: 1 } });
  if (existing) {
    if (existing.role !== 'admin') throw new Error('This address already has a non-admin account. Review it manually.');
    console.log('Admin already exists. No account changed.');
    return;
  }
  await auth.api.createUser({
    body: { email, password, name: process.env.ADMIN_NAME || 'Portfolio Admin', role: 'admin' },
  });
  console.log('Admin created. Remove ADMIN_PASSWORD from the environment.');
}

seedAdmin().then(() => process.exit(0)).catch(error => {
  console.error('Admin setup failed.', error instanceof Error ? error.message : 'Review configuration.');
  process.exit(1);
});
