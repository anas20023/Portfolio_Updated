import {cache} from 'react';
import {unstable_cache,revalidatePath,revalidateTag} from 'next/cache';
import {connectDB} from '@/lib/db';
import {BlogPost,Category,Tag} from '@/models/BlogPost';
import {readingTime,slugSchema,type Article,type Listing} from '@/data/articles';

const seconds=Math.min(86400,Math.max(1,Math.floor(Number(process.env.BLOG_REVALIDATE_SECONDS)||300)));
const publicFilter={status:'PUBLISHED' as const,publishedAt:{$ne:null}};
type Scope='category'|'tag';
async function read(scope?:Scope,slug?:string):Promise<Article[]>{
  await connectDB();
  const filter=!slug?{}:scope==='tag'?{tags:slug}:scope==='category'?{category:slug}:{slug};
  const rows=await BlogPost.find({...publicFilter,...filter}).sort({publishedAt:-1}).lean();
  if(!rows.length) return [];
  const [categories,tags]=await Promise.all([Category.find().lean(),Tag.find().lean()]);
  const labels=new Map(tags.map(t=>[t._id,t.name]));
  return rows.map(r=>({
    title:r.title,slug:r.slug,excerpt:r.excerpt,content:r.content,author:r.author,
    categorySlug:r.category,tagSlugs:r.tags,category:categories.find(t=>t._id===r.category)?.name??r.category,tags:r.tags.map(t=>labels.get(t)??t),
    date:r.publishedAt!.toISOString(),updated:r.updatedAt.toISOString(),minutes:readingTime(r.content),
    featured:r.featured,seoTitle:r.seoTitle,seoDescription:r.seoDescription,canonicalUrl:r.canonicalUrl,
    coverImage:r.coverImage,coverAlt:r.coverAlt,diagram:r.diagram,
  }));
}
export const getPublished=cache(async(scope?:Scope,slug?:string):Promise<Listing[]>=>{
  if (slug&&!slugSchema.safeParse(slug).success) return [];
  const key=scope?'blog:'+scope+':'+slug:'blog:list';
  try {
    return await unstable_cache(async()=>{
      const posts=await read(scope,slug);
      return posts.map(({content:_,diagram:__,...item})=>item);
    },[key],{tags:['blog:list',key],revalidate:seconds})();
  } catch {
    console.warn('Article listing unavailable.');
    return [];
  }
});
export const getArticle=cache(async(slug:string)=>{
  if(!slugSchema.safeParse(slug).success) return null;
  const key='blog:post:'+slug;
  return unstable_cache(async()=>(await read(undefined,slug))[0]??null,[key],{tags:['blog:posts',key],revalidate:seconds})();
});

export function invalidateBlog(...posts:({slug:string; category:string; tags:string[]}|null)[]){
  const tags=new Set(['blog:list']);
  const paths=new Set(['/blog','/rss.xml','/sitemap.xml','/api/search','/skills']);
  if(!posts.length)tags.add('blog:posts');
  for(const post of posts){
    if(!post)continue;
    tags.add('blog:post:'+post.slug);
    tags.add('blog:category:'+post.category);
    paths.add('/blog/'+post.slug);
    paths.add('/blog/category/'+post.category);
    for (const tag of post.tags){
      tags.add('blog:tag:'+tag);
      paths.add('/blog/tag/'+tag);
    }
  }
  tags.forEach(tag=>revalidateTag(tag,{expire:0}));
  paths.forEach(path=>revalidatePath(path));
  revalidatePath('/blog','layout');
}
