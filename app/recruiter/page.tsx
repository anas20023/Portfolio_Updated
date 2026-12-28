import { configured } from '@/lib/assistant-gemini';
import { portfolioEvidence } from '@/lib/assistant-evidence';
import { Recruiter } from './Recruiter';

export const metadata = { title: 'Recruiter view', description: 'Compare a role with published portfolio evidence.' };
export const dynamic = 'force-dynamic';

export default async function RecruiterPage() {
  const { facts, name } = await portfolioEvidence();
  return <Recruiter facts={facts} name={name} enhanced={configured()} />;
}
