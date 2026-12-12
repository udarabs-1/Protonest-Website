import { getServerSideSitemap, type ISitemapField } from 'next-sitemap';
import { getCmsBlogs } from '@/lib/cms-blogs';
import { getCmsNews } from '@/lib/cms-news';
import { getPortfolio } from '@/lib/cms-portfolio';

// Blog posts and portfolio items from the CMS for search engines. Listed in robots.txt and sitemap.xml by
// next-sitemap (see next-sitemap.config.js), and updated hourly so new posts are found
// without rebuilding the site.
export const revalidate = 3600;

export async function GET() {
    const blogs = await getCmsBlogs(null, { next: { revalidate: 3600 } }).catch((err) => {
        console.error('Error building blog sitemap:', err);
        return [];
    });

    const fields: ISitemapField[] = blogs
        .filter((blog) => blog.published && blog.slug)
        .map((blog) => ({
            loc: `https://protonest.co/resources/blog/${blog.slug}`,
            lastmod: new Date(blog.updated_at || blog.created_at).toISOString(),
            changefreq: 'monthly',
            priority: 0.7,
        }));

    const init = { next: { revalidate: 3600 } };
    const projects = await getPortfolio('project', init).catch(() => []);
    for (const item of projects) {
        if (!item.slug || item.no_index) continue;
        fields.push({
            loc: `https://protonest.co/resources/portfolio/${encodeURIComponent(item.slug)}`,
            lastmod: new Date(item.updated_at || item.created_at).toISOString(),
            changefreq: 'monthly',
            priority: 0.6,
        });
    }

    // Published News articles (drafts never come back from the CMS's public API)
    const news = await getCmsNews(init).catch(() => []);
    for (const item of news) {
        if (!item.slug || item.no_index || !item.published) continue;
        fields.push({
            loc: `https://protonest.co/resources/news/${encodeURIComponent(item.slug)}`,
            lastmod: new Date(item.updated_at || item.created_at).toISOString(),
            changefreq: 'monthly',
            priority: 0.7,
        });
    }

    return getServerSideSitemap(fields);
}
