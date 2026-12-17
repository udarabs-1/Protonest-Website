import type { Metadata } from 'next';

const title = 'News | Protonest';
const description =
    'Protonest news and announcements: partnerships, awards, project milestones, launches and events.';

export const metadata: Metadata = {
    title: { absolute: title },
    description,
    alternates: { canonical: 'https://protonest.co/resources/news' },
    openGraph: {
        type: 'website',
        url: 'https://protonest.co/resources/news',
        siteName: 'Protonest',
        title,
        description,
        images: [{ url: '/og-image-home.png', width: 1200, height: 630, alt: 'Protonest News' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image-home.png'] },
};

export default function NewsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
