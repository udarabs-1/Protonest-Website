import type { Metadata } from 'next';

import { htmlToText } from '@/lib/article-html';
import { getCmsNewsItem } from '@/lib/cms-news';

type Props = { params: Promise<{ slug: string }> };

const DEFAULT_IMAGE = 'https://protonest.co/og-image-home.png';

// Uses the CMS SEO tab and falls back to the article itself for anything left blank
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    try {
        const news = await getCmsNewsItem(slug, { next: { revalidate: 60 } });
        if (news) {
            const title = news.seo_title || `${news.title} | Protonest News`;
            const description = news.seo_description || news.excerpt || htmlToText(news.content).slice(0, 155);
            const canonical = news.canonical_url || `https://protonest.co/resources/news/${news.slug}`;
            const image = news.seo_image || news.cover_image || DEFAULT_IMAGE;
            return {
                title: { absolute: title },
                description,
                alternates: { canonical },
                robots: news.no_index ? { index: false, follow: true } : undefined,
                openGraph: {
                    title,
                    description,
                    url: canonical,
                    siteName: 'Protonest',
                    locale: 'en_US',
                    type: 'article',
                    publishedTime: news.published_at || news.created_at,
                    modifiedTime: news.updated_at,
                    images: [{ url: image, alt: news.title }],
                },
                twitter: { card: 'summary_large_image', title, description, images: [image] },
            };
        }
    } catch (error) {
        console.error('Error fetching news metadata:', error);
    }
    return {
        title: { absolute: 'News | Protonest' },
        alternates: { canonical: `https://protonest.co/resources/news/${slug}` },
    };
}

export default function NewsArticleLayout({ children }: { children: React.ReactNode }) {
    return children;
}
