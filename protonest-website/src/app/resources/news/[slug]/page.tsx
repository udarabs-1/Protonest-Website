import { notFound, permanentRedirect } from 'next/navigation';

import BlogArticle from '@/app/blog/[slug]/BlogArticle';
import { htmlToText, prepareArticle } from '@/lib/article-html';
import { CMS_URL } from '@/lib/cms-blogs';
import { getCmsNews, getCmsNewsItem } from '@/lib/cms-news';
import { ARTICLE_IMAGE_PREFIXES, NEWS_ARTICLE, newsJsonLd } from '../news-article';

// Built on the server from the CMS, with the Blog article layout. Published edits show within a minute.
export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

const cleanSlug = (slug: string): string =>
    slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export async function generateStaticParams() {
    try {
        const news = await getCmsNews({ next: { revalidate: 60 } });
        return news.filter((item) => item.slug).map((item) => ({ slug: item.slug }));
    } catch (err) {
        console.error('Could not list news to pre-build:', err);
        return [];
    }
}

export default async function NewsArticlePage({ params }: Props) {
    const { slug: rawSlug } = await params;
    let slug = rawSlug;
    try {
        slug = decodeURIComponent(rawSlug);
    } catch {
        // keep the raw value
    }
    const clean = cleanSlug(slug);
    if (clean && clean !== slug) permanentRedirect(`/resources/news/${clean}`);

    const cache = { next: { revalidate: 60 } };
    const [news, all] = await Promise.all([
        getCmsNewsItem(slug, cache),
        getCmsNews(cache).catch(() => []),
    ]);
    if (!news || !news.published) notFound();

    const { content, toc } = prepareArticle(news.content, news.title, CMS_URL, ARTICLE_IMAGE_PREFIXES);
    const suggested = all.filter((item) => item.id !== news.id).slice(0, 2);
    const description = news.seo_description || news.excerpt || htmlToText(news.content).slice(0, 155);
    // "<" is escaped so text from the CMS can't close the script tag
    const jsonLd = JSON.stringify(newsJsonLd(news, description)).replace(/</g, '\\u003c');

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
            <BlogArticle blog={{ ...news, content }} tocItems={toc} suggestedBlogs={suggested} section={NEWS_ARTICLE} />
        </>
    );
}
