import BlogList, { type ListSection } from '@/app/blog/BlogList';
import { getCmsNews } from '@/lib/cms-news';

// Built on the server from the CMS, newest first. New articles appear within a minute.
export const revalidate = 60;

const NEWS_LIST: ListSection = {
    basePath: '/resources/news',
    eyebrow: 'Protonest News',
    heading: 'News and announcements',
    intro: 'Protonest wins and company updates: new partnerships, awards, project milestones, launches and events.',
    searchLabel: 'Search the news',
    showAuthor: false,
    blogJsonLd: false,
};

export default async function NewsPage() {
    const news = await getCmsNews({ next: { revalidate: 60 } }).catch((err) => {
        console.error('Error fetching news:', err);
        return [];
    });
    return <BlogList initialBlogs={news} categories={[]} section={NEWS_LIST} />;
}
