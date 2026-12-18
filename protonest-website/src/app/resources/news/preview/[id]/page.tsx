import { notFound } from 'next/navigation';

import BlogArticle from '@/app/blog/[slug]/BlogArticle';
import { PreviewBadge, PreviewNotice, previewMetadata } from '@/app/components/preview-notice';
import { prepareArticle } from '@/lib/article-html';
import { CMS_URL } from '@/lib/cms-blogs';
import { getCmsNewsPreview } from '@/lib/cms-news';
import { checkPreviewSecret } from '@/lib/preview';
import { ARTICLE_IMAGE_PREFIXES, NEWS_ARTICLE } from '../../news-article';

// Editors' preview of a News draft, opened from the CMS "Preview" button. Always fresh, never
// cached, and kept out of search results. A wrong secret shows "not found".
export const dynamic = 'force-dynamic';
export const metadata = previewMetadata('News');

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ secret?: string }>;
};

export default async function NewsPreviewPage({ params, searchParams }: Props) {
    const [{ id }, { secret }] = await Promise.all([params, searchParams]);
    const check = checkPreviewSecret(secret);
    if (check === 'not-set-up') return <PreviewNotice problem="not-set-up" />;
    if (check === 'wrong') notFound();

    const news = await getCmsNewsPreview(id);
    if (!news) return <PreviewNotice problem="not-loaded" />;

    const { content, toc } = prepareArticle(news.content, news.title, CMS_URL, ARTICLE_IMAGE_PREFIXES);
    return (
        <>
            <PreviewBadge published={news.published} />
            <BlogArticle blog={{ ...news, content }} tocItems={toc} suggestedBlogs={[]} section={NEWS_ARTICLE} />
        </>
    );
}
