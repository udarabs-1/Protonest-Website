import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import BlogArticle from '@/app/blog/[slug]/BlogArticle';
import { prepareArticle } from '@/lib/article-html';
import { CMS_URL } from '@/lib/cms-blogs';
import { getCmsNewsPreview } from '@/lib/cms-news';
import { ARTICLE_IMAGE_PREFIXES, NEWS_ARTICLE } from '../../news-article';

// Editors' preview of a News draft, opened from the CMS "Preview" button. Always fresh, never
// cached, and kept out of search results. Without the right secret it shows "not found".
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: { absolute: 'Preview | Protonest News' },
    robots: { index: false, follow: false, nocache: true },
};

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ secret?: string }>;
};

export default async function NewsPreviewPage({ params, searchParams }: Props) {
    const [{ id }, { secret }] = await Promise.all([params, searchParams]);
    if (!process.env.NEWS_PREVIEW_SECRET || secret !== process.env.NEWS_PREVIEW_SECRET) notFound();

    const news = await getCmsNewsPreview(id);
    if (!news) notFound();

    const { content, toc } = prepareArticle(news.content, news.title, CMS_URL, ARTICLE_IMAGE_PREFIXES);
    return (
        <>
            <div className="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#191919] px-5 py-2 text-sm font-medium text-white shadow-lg">
                Preview{news.published ? '' : ' · draft, not published yet'}
            </div>
            <BlogArticle blog={{ ...news, content }} tocItems={toc} suggestedBlogs={[]} section={NEWS_ARTICLE} />
        </>
    );
}
