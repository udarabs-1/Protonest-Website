import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import BlogArticle from '@/app/blog/[slug]/BlogArticle';
import { prepareArticle } from '@/lib/article-html';
import { CMS_URL } from '@/lib/cms-blogs';
import { getCmsNewsPreview } from '@/lib/cms-news';
import { ARTICLE_IMAGE_PREFIXES, NEWS_ARTICLE } from '../../news-article';

// Editors' preview of a News draft, opened from the CMS "Preview" button. Always fresh, never
// cached, and kept out of search results. A wrong secret shows "not found"; a missing one explains
// that preview isn't set up yet.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: { absolute: 'Preview | Protonest News' },
    robots: { index: false, follow: false, nocache: true },
};

function PreviewNotice({ text }: { text: string }) {
    return (
        <main className="flex min-h-[60vh] items-center justify-center px-6">
            <div className="max-w-[560px] text-center">
                <h1 className="font-montserrat text-[28px] font-medium text-[#333333]">News preview</h1>
                <p className="mt-4 font-poppins text-[16px] leading-relaxed text-[#6C6C6C]">{text}</p>
            </div>
        </main>
    );
}

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ secret?: string }>;
};

export default async function NewsPreviewPage({ params, searchParams }: Props) {
    const [{ id }, { secret }] = await Promise.all([params, searchParams]);
    // Preview is not set up yet: NEWS_PREVIEW_SECRET is missing on the CMS or on the website
    if (!process.env.NEWS_PREVIEW_SECRET || !secret) {
        return <PreviewNotice text="Preview isn't set up yet. Add the same NEWS_PREVIEW_SECRET to the CMS and the website environment variables, then restart or redeploy both." />;
    }
    if (secret !== process.env.NEWS_PREVIEW_SECRET) notFound();

    const news = await getCmsNewsPreview(id);
    if (!news) {
        return <PreviewNotice text="This draft couldn't be loaded. Check that NEWS_PREVIEW_SECRET has the same value on the CMS and the website, and that the article still exists." />;
    }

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
