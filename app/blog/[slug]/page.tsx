import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import gfm from 'remark-gfm';
import highlight from 'rehype-highlight';
import {getArticle,getPublished} from '@/lib/blog';
import {siteConfig} from '@/lib/constants';
import {jsonLd,headingsFor} from '@/data/articles';
import {Flow} from '@/components/projects/Flow';
import {ArticleResources} from '@/components/ArticleResources';
import {AdSlot} from '@/components/AdSlot';
import {Share} from '../Share';

export const dynamic='force-static';
export const dynamicParams=true;
export const revalidate=300;
export async function generateStaticParams(){
  return (await getPublished()).map(({slug})=>({slug}));
}
type Params={params:Promise<{slug:string}>};
async function article({params}:Params){
  return await getArticle((await params).slug)??notFound();
}
export async function generateMetadata(props:Params){
  const a=await article(props);
  const title=a.seoTitle||a.title;
  const description=a.seoDescription||a.excerpt;
  const url=a.canonicalUrl||siteConfig.url+'/blog/'+a.slug;
  const images=a.coverImage?[{url:a.coverImage,alt:a.coverAlt}]:undefined;
  return {title,description,keywords:a.tags,alternates:{canonical:url},
    openGraph:{type:'article',title,description,url,images,publishedTime:a.date,modifiedTime:a.updated,authors:[a.author]},
    twitter:{card:images?'summary_large_image':'summary',title,description,images}};
}
export default async function Post(props:Params){
    const a=await article(props);
    const url=a.canonicalUrl||siteConfig.url+'/blog/'+a.slug;
    const schema={'@context':'https://schema.org','@graph':[
      {'@type':'BlogPosting',headline:a.title,description:a.excerpt,image:a.coverImage||undefined,
       author:{'@type':'Person',name:a.author,url:siteConfig.url},datePublished:a.date,dateModified:a.updated,mainEntityOfPage:url},
      {'@type':'BreadcrumbList',itemListElement:[
        {'@type':'ListItem',position:1,name:'Technical writing',item:siteConfig.url+'/blog'},
        {'@type':'ListItem',position:2,name:a.title,item:url}
      ]}
    ]};
    const related=(await getPublished()).filter(b=>a.slug!==b.slug&&
      (a.categorySlug===b.categorySlug||b.tagSlugs.some(tag=>a.tagSlugs.includes(tag)))).slice(0,3);
    const headings=headingsFor(a.content);
    return (
        <article data-article-slug={a.slug} className="wrap page max-w-3xl break-words">
            <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}}/>
            <Link href="/blog" className="control mb-6">All writing</Link>
            <h1>{a.title}</h1>
            <p className="my-5 text-sm text-muted">
              <Link href="/about" className="underline">{a.author}</Link> · {a.minutes} min read<br/>
              Published <time dateTime={a.date}>{a.date.slice(0,10)}</time> · Updated <time dateTime={a.updated}>{a.updated.slice(0,10)}</time>
            </p>
            <div className="flex flex-wrap gap-2">
              <Link className="chip" href={'/blog/category/'+a.categorySlug}>{a.category}</Link>
              {a.tags.map((tag,i)=><Link key={a.tagSlugs[i]} className="chip" href={'/blog/tag/'+a.tagSlugs[i]}>#{tag}</Link>)}
            </div>
            {a.coverImage&&<Image unoptimized width={1200} height={630} className="my-8 h-auto w-full rounded-xl" src={a.coverImage} alt={a.coverAlt} referrerPolicy="no-referrer"/>}
            {!!headings.length && (
                <nav
                    aria-label="Contents"
                    className="my-8 grid gap-2 border-l border-border pl-4">
                    {headings.map((h, i) => (
                        <a
                            className="hover:underline"
                            key={i}
                            href={'#part-' + h.line}>
                            {h.text}
                        </a>
                    ))}
                </nav>
            )}
            {!!a.diagram.length && <Flow steps={a.diagram} />}
            <div className="markdown my-8 leading-relaxed">
                <ReactMarkdown
                    skipHtml
                    remarkPlugins={[gfm]}
                    rehypePlugins={[[highlight, { ignoreMissing: true }]]}
                    components={{
                        h2: ({ node, children }) => (
                            <h2
                                className="scroll-mt-24"
                                id={
                                    'part-' +
                                    (node?.position?.start.line ?? 0)
                                }>
                                {children}
                            </h2>
                        ),
                    }}>
                    {a.content}
                </ReactMarkdown>
            </div>
            <Share slug={a.slug} title={a.title}/>
            <AdSlot/>
            <ArticleResources slug={a.slug}/>
            {!!related.length && (
                <section>
                    <h2>Related articles</h2>
                    {related.map((b) => (
                        <Link
                            key={b.slug}
                            className="block underline"
                            href={'/blog/' + b.slug}>
                            {b.title}
                        </Link>
                    ))}
                </section>
            )}
        </article>
    );
}
