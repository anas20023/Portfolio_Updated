import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { admin } from 'better-auth/plugins';
import { MongoClient } from 'mongodb';
import { randomBytes } from 'node:crypto';

const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio', {
  serverSelectionTimeoutMS: 4000,
});
export const authDb = client.db();
const secret = process.env.BETTER_AUTH_SECRET;
export const authConfigured = Boolean(secret && secret.length >= 32);

export const auth = betterAuth({
  database: mongodbAdapter(authDb),
  // A build without credentials may render public pages. Auth endpoints stay closed.
  secret: authConfigured ? secret : randomBytes(32).toString('hex'),
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  emailAndPassword: { enabled: true, disableSignUp: true },
  plugins: [admin({ defaultRole: 'user' })],
});
