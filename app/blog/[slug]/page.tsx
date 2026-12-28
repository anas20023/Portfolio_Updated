import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import gfm from 'remark-gfm';
import highlight from 'rehype-highlight';
import { published } from '@/data/articles';
import { Flow } from '@/components/projects/Flow';

type Params = { params: Promise<{ slug: string }> };
async function article({ params }: Params) {
    const { slug } = await params;
    return published.find((a) => a.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Params) {
    const a = await article(props);
    return {
        title: a.title,
        description: a.description,
        keywords: a.tags,
        alternates: { canonical: '/blog/' + a.slug },
        openGraph: {
            type: 'article',
            title: a.title,
            description: a.description,
            publishedTime: a.date,
        },
    };
}
export default async function Post(props: Params) {
    const a = await article(props);
    const related = published
        .filter(
            (b) =>
                a !== b &&
                (a.category === b.category ||
                    b.tags.some((tag) => a.tags.includes(tag))),
        )
        .slice(0, 3);
    const headings: string[] =
        a.body.replace(/^```[\s\S]*?^```/gm, '').match(/^## .+$/gm) ?? [];
    return (
        <article className="wrap page max-w-3xl">
            <Link href="/blog" className="control mb-6">
                All writing
            </Link>
            <h1>{a.title}</h1>
            <p className="my-5 text-sm text-muted">
                {a.date} · {a.category} ·{' '}
                {Math.max(
                    1,
                    Math.ceil(a.body.trim().split(/\s+/).length / 220),
                )}{' '}
                min read
            </p>
            <div className="flex flex-wrap gap-2">
                {a.tags.map((t) => (
                    <span className="chip" key={t}>
                        {t}
                    </span>
                ))}
            </div>
            {!!headings.length && (
                <nav
                    aria-label="Contents"
                    className="my-8 grid gap-2 border-l border-border pl-4">
                    {headings.map((h, i) => (
                        <a
                            className="hover:underline"
                            key={i}
                            href={'#part-' + i}>
                            {h.slice(3)}
                        </a>
                    ))}
                </nav>
            )}
            {a.diagram && <Flow steps={a.diagram} />}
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
                                    headings.indexOf(
                                        a.body.split('\n')[
                                            (node?.position?.start.line ?? 1) -
                                                1
                                        ],
                                    )
                                }>
                                {children}
                            </h2>
                        ),
                    }}>
                    {a.body}
                </ReactMarkdown>
            </div>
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
