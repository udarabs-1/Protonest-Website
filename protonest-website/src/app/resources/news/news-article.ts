import type { ArticleSection } from '@/app/blog/[slug]/BlogArticle';
import { CMS_URL } from '@/lib/cms-blogs';
import type { CmsNews } from '@/lib/cms-news';

// Shared by the News article page and the editors' preview

export const NEWS_ARTICLE: ArticleSection = {
    basePath: '/resources/news',
    allLabel: 'All news',
    moreTitle: 'More News',
    showAuthor: false,
};

// Article pictures from these addresses are resized per screen (see optimizeArticleImages);
// they must match images.remotePatterns in next.config.ts
export const ARTICLE_IMAGE_PREFIXES = [`${CMS_URL}/api/media/`, /^https:\/\/[a-z0-9-]+\.blob\.core\.windows\.net\//];

/** Structured data Google uses for news results */
export const newsJsonLd = (news: CmsNews, description: string) => {
    const url = news.canonical_url || `https://protonest.co/resources/news/${news.slug}`;
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'NewsArticle',
                headline: news.title,
                description,
                image: news.seo_image || news.cover_image || 'https://protonest.co/og-image-home.png',
                url,
                mainEntityOfPage: { '@type': 'WebPage', '@id': url },
                datePublished: news.published_at || news.created_at,
                dateModified: news.updated_at,
                inLanguage: 'en',
                author: { '@type': 'Organization', name: 'Protonest IoT', url: 'https://protonest.co' },
                publisher: {
                    '@type': 'Organization',
                    name: 'Protonest IoT',
                    url: 'https://protonest.co',
                    logo: { '@type': 'ImageObject', url: 'https://protonest.co/logo.webp' },
                },
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://protonest.co' },
                    { '@type': 'ListItem', position: 2, name: 'News', item: 'https://protonest.co/resources/news' },
                    { '@type': 'ListItem', position: 3, name: news.title, item: url },
                ],
            },
        ],
    };
};
