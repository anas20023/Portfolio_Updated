import { z } from 'zod';

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const slugSchema = z.string().max(120).regex(slugPattern, 'Use lower-case letters, numbers and single hyphens.');
export const blogStates = ['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED'] as const;
export const taxonomySchema = z.object({
  kind: z.enum(['category','tag']),
  name: z.string().trim().min(1).max(80),
  slug: slugSchema,
  description: z.string().trim().max(500).default(''),
});
export function topicSlug(name: string) {
  return name.toLowerCase().trim().replace(/\+/g,'plus').replace(/#/g,'sharp').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}
const url = z.string().max(2048).url().refine(s => {
  if (!URL.canParse(s)) return false;
  const u = new URL(s);
  return u.protocol === 'https:' && !u.username && !u.password;
},'Only HTTPS URLs are allowed.').or(z.literal('')).default('');
const topic = z.string().trim().min(1).max(80).refine(s => slugSchema.safeParse(topicSlug(s)).success,'Use a topic with a short Latin slug.');
export const postSchema = z.object({
  title:z.string().trim().min(1).max(180),
  slug:slugSchema.refine(s=>s!=='category' && s!=='tag','Reserved slug'),
  excerpt:z.string().trim().max(600).default(''),
  content:z.string().trim().max(200000).default(''),
  status:z.enum(blogStates).default('DRAFT'),
  category:topic.default('Engineering'),
  tags:z.array(topic).max(15).default([]),
  coverImage:url, coverAlt:z.string().trim().max(200).default(''),
  seoTitle:z.string().trim().max(180).default(''),
  seoDescription:z.string().trim().max(500).default(''), canonicalUrl:url,
  scheduledAt:z.string().datetime({offset:true}).nullish(),
  featured:z.boolean().default(false),
  diagram:z.array(z.object({label:z.string().trim().min(1).max(48),detail:z.string().trim().min(1).max(500)})).max(5).default([]),
}).superRefine((post,ctx)=>{
  const fail=(message:string)=>ctx.addIssue({code:'custom',message});
  if (post.status==='SCHEDULED' && (!post.scheduledAt || Date.parse(post.scheduledAt)<=Date.now())) fail('Select a future publication time.');
  if (post.status==='PUBLISHED'||post.status==='SCHEDULED'){
    if (!post.content || !post.excerpt) fail('Content and excerpt are required to publish.');
    if (post.coverImage && !post.coverAlt) fail('Describe the cover image before publishing.');
  }
});
export type PostInput=z.infer<typeof postSchema>;
export type Taxonomy=z.infer<typeof taxonomySchema>;
export type AdminPost = PostInput & {_id:string;publishedAt:string|null;updatedAt:string};
export type Article = Omit<PostInput,'status'|'scheduledAt'> & {
  categorySlug:string; tagSlugs:string[]; date:string;updated:string;author:string;minutes:number;
};
export type Listing=Omit<Article,'content'|'diagram'>;
export function readingTime(content:string){return Math.max(1,Math.ceil(content.trim().split(/\s+/).length/220))}
export function jsonLd(data:unknown){return JSON.stringify(data).replaceAll('<','\\u003c')}


export function headingsFor(content:string){
  let fence='';
  const headings:{line:number;text:string}[]=[];
  const lines=content.split('\n');
  for(const [index,line] of lines.entries()){
    const marker=/^\s*(\x60{3,}|~{3,})/.exec(line)?.[1];
    if(marker){
      if(!fence)fence=marker;
      else if(marker.startsWith(fence))fence='';
    }else if(!fence&&line.startsWith('## ')){
      headings.push({line:index+1,text:line.slice(3).trim()});
    }
  }
  return headings;
}
