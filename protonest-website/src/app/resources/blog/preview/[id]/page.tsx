import { notFound } from 'next/navigation';

import BlogArticle from '@/app/blog/[slug]/BlogArticle';
import { PreviewBadge, PreviewNotice, previewMetadata } from '@/app/components/preview-notice';
import { prepareArticle } from '@/lib/article-html';
import { CMS_URL } from '@/lib/cms-blogs';
import { checkPreviewSecret, getBlogPreview } from '@/lib/preview';

// Editors' preview of a blog post draft, opened from the CMS "Preview" button. Always fresh, never
// cached, and kept out of search results. A wrong secret shows "not found".
// (This real route is matched before the /resources/blog/:path* rewrite in next.config.ts.)
export const dynamic = 'force-dynamic';
export const metadata = previewMetadata('Blog');

// Same as the live article page (app/blog/[slug]/page.tsx)
const ARTICLE_IMAGE_PREFIXES = [`${CMS_URL}/api/media/`, /^https:\/\/[a-z0-9-]+\.blob\.core\.windows\.net\//];

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ secret?: string }>;
};

export default async function BlogPreviewPage({ params, searchParams }: Props) {
    const [{ id }, { secret }] = await Promise.all([params, searchParams]);
    const check = checkPreviewSecret(secret);
    if (check === 'not-set-up') return <PreviewNotice problem="not-set-up" />;
    if (check === 'wrong') notFound();

    const blog = await getBlogPreview(id);
    if (!blog) return <PreviewNotice problem="not-loaded" />;

    const { content, toc } = prepareArticle(blog.content, blog.title, CMS_URL, ARTICLE_IMAGE_PREFIXES);
    return (
        <>
            <PreviewBadge published={blog.published} />
            <BlogArticle blog={{ ...blog, content }} tocItems={toc} suggestedBlogs={[]} />
        </>
    );
}
