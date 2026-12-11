// News articles from Protonest CMS, in the same shape as blog posts, so the News pages can use
// the Blog list and article layouts. News has no author or categories: it is company news.

import {
  cmsFetch,
  CMS_URL,
  mediaBlur,
  mediaSizeUrl,
  mediaUrl,
  tenantQuery,
  type CmsBlog,
  type Media,
} from './cms-blogs';

export type CmsNews = CmsBlog;

type PayloadNews = {
  id: string;
  title: string;
  slug: string;
  summary?: string | null;
  content_html?: string | null;
  featuredImage?: Media;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  _status?: string;
  seo?: {
    title?: string | null;
    description?: string | null;
    image?: Media;
    canonicalURL?: string | null;
    noIndex?: boolean | null;
  } | null;
};

const toNews = (doc: PayloadNews): CmsNews => ({
  id: doc.id,
  title: doc.title,
  slug: doc.slug,
  content: doc.content_html ?? '',
  excerpt: doc.summary?.trim() || doc.seo?.description?.trim() || undefined,
  cover_image: mediaUrl(doc.featuredImage) ?? mediaUrl(doc.seo?.image),
  cover_card: mediaSizeUrl(doc.featuredImage, 'card') ?? mediaSizeUrl(doc.seo?.image, 'card'),
  cover_blur: mediaBlur(doc.featuredImage) ?? mediaBlur(doc.seo?.image),
  categories: [],
  keywords: [],
  author: 'Protonest IoT',
  seo_title: doc.seo?.title?.trim() || undefined,
  seo_description: doc.seo?.description?.trim() || doc.summary?.trim() || undefined,
  seo_image: mediaUrl(doc.seo?.image),
  canonical_url: doc.seo?.canonicalURL?.trim() || undefined,
  no_index: Boolean(doc.seo?.noIndex),
  published: doc._status !== 'draft',
  published_at: doc.publishedAt ?? undefined,
  created_at: doc.publishedAt ?? doc.createdAt,
  updated_at: doc.updatedAt,
});

/** Published News articles for this website, newest first. */
export const getCmsNews = async (init?: RequestInit): Promise<CmsNews[]> => {
  const tenant = await tenantQuery(init);
  if (!tenant) return [];
  const { docs } = await cmsFetch<{ docs: PayloadNews[] }>(
    `news?${tenant}&depth=1&limit=100&sort=-publishedAt`,
    init,
  );
  return docs.map(toNews);
};

/** One published News article by slug, or null. */
export const getCmsNewsItem = async (slug: string, init?: RequestInit): Promise<CmsNews | null> => {
  const tenant = await tenantQuery(init);
  if (!tenant) return null;
  const { docs } = await cmsFetch<{ docs: PayloadNews[] }>(
    `news?${tenant}&where[slug][equals]=${encodeURIComponent(slug)}&depth=1&limit=1`,
    init,
  );
  return docs[0] ? toNews(docs[0]) : null;
};

/**
 * The latest draft of a News article, for the editors' preview. Server only: it sends the
 * shared NEWS_PREVIEW_SECRET to the CMS, which then returns the unpublished version.
 */
export const getCmsNewsPreview = async (id: string): Promise<CmsNews | null> => {
  const secret = process.env.NEWS_PREVIEW_SECRET;
  if (!secret) return null;
  const res = await fetch(`${CMS_URL}/api/news/preview/${encodeURIComponent(id)}`, {
    headers: { 'x-preview-secret': secret },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return toNews((await res.json()) as PayloadNews);
};
