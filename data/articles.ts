import type { FlowStep } from '@/data/flows';

export interface Article {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  body: string;
  diagram?: FlowStep[];
  draft?: boolean;
}

// Only owner-approved Markdown belongs here. Drafts are excluded from public indexes.
const articles: Article[] = [];
export const published = articles.filter(a => !a.draft).sort((a,b)=>b.date.localeCompare(a.date));
