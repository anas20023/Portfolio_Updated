import { configured } from '@/lib/assistant-gemini';
import { Ask } from './Ask';

export const metadata = { title: 'Ask about my work', description: 'Explore portfolio evidence with cited answers.' };
export const dynamic = 'force-dynamic';

export default function AskPage() {
  return <Ask enhanced={configured()} />;
}
