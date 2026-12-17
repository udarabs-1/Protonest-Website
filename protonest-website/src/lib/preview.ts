import { CMS_URL, toBlog, type CmsBlog, type PayloadPost } from './cms-blogs';
import { toItem, type PayloadProject, type PortfolioItem } from './cms-portfolio';

// Editors' preview of unpublished drafts (Blog, Portfolio, News), opened from the CMS "Preview"
// button. Server only.
//
// One shared secret: the CMS puts it in the Preview link, and the website sends it back when it asks
// the CMS for the draft. Set the same PREVIEW_SECRET on the website and the CMS (a different value
// for dev and production). NEWS_PREVIEW_SECRET is still read so older setups keep working.
const PREVIEW_SECRET = process.env.PREVIEW_SECRET || process.env.NEWS_PREVIEW_SECRET || '';

/** "not-set-up": no secret on this website or in the link. "wrong": the link's secret doesn't match. */
export const checkPreviewSecret = (secret?: string): 'ok' | 'not-set-up' | 'wrong' => {
  if (!PREVIEW_SECRET || !secret) return 'not-set-up';
  return secret === PREVIEW_SECRET ? 'ok' : 'wrong';
};

/** The latest draft from the CMS preview endpoint, or null. */
export const fetchPreviewDoc = async <T>(collection: 'blog-posts' | 'projects' | 'news', id: string): Promise<T | null> => {
  if (!PREVIEW_SECRET) return null;
  try {
    const res = await fetch(`${CMS_URL}/api/${collection}/preview/${encodeURIComponent(id)}`, {
      headers: { 'x-preview-secret': PREVIEW_SECRET },
      cache: 'no-store',
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch (err) {
    console.error(`Preview of ${collection}/${id} failed`, err);
    return null;
  }
};

export const getBlogPreview = async (id: string): Promise<CmsBlog | null> => {
  const doc = await fetchPreviewDoc<PayloadPost>('blog-posts', id);
  return doc ? toBlog(doc) : null;
};

export const getPortfolioPreview = async (id: string): Promise<PortfolioItem | null> => {
  const doc = await fetchPreviewDoc<PayloadProject>('projects', id);
  return doc ? toItem(doc) : null;
};
