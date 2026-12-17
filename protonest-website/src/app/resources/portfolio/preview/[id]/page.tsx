import { notFound } from 'next/navigation';

import PortfolioDetail from '@/app/portfolio/_components/PortfolioDetail';
import { PreviewBadge, PreviewNotice, previewMetadata } from '@/app/components/preview-notice';
import { checkPreviewSecret, getPortfolioPreview } from '@/lib/preview';

// Editors' preview of a portfolio item draft, opened from the CMS "Preview" button. Always fresh,
// never cached, and kept out of search results. A wrong secret shows "not found".
// (This real route is matched before the /resources/portfolio/:slug rewrite in next.config.ts.)
export const dynamic = 'force-dynamic';
export const metadata = previewMetadata('Portfolio');

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ secret?: string }>;
};

export default async function PortfolioPreviewPage({ params, searchParams }: Props) {
    const [{ id }, { secret }] = await Promise.all([params, searchParams]);
    const check = checkPreviewSecret(secret);
    if (check === 'not-set-up') return <PreviewNotice problem="not-set-up" />;
    if (check === 'wrong') notFound();

    const item = await getPortfolioPreview(id);
    if (!item) return <PreviewNotice problem="not-loaded" />;

    return (
        <>
            <PreviewBadge published={item.published} />
            <PortfolioDetail previewItem={item} />
        </>
    );
}
