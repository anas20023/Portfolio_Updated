import { report } from '@/lib/admin-report';

export async function GET(req:Request) {
  return report(req,false);
}
