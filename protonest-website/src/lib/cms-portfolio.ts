// Portfolio (projects and research) from Protonest CMS, in the shape the portfolio pages use.
// Until the items are imported into the CMS, it falls back to the old backend API.

import { cmsFetch, mediaBlur, mediaSizeUrl, mediaUrl, tenantQuery, type Media } from './cms-blogs';
import { splitProjectFacts } from './portfolio-facts';

// Same values as the CMS (protonest-cms/src/lib/portfolioOptions.ts)
export const INDUSTRIES: Record<string, string> = {
  'access-control': 'Access Control',
  'smart-home': 'Smart Home & Appliances',
  'consumer-electronics': 'Consumer Electronics',
  'safety-security': 'Safety & Security',
  'hygiene-cleaning': 'Hygiene & Cleaning',
  connectivity: 'Connectivity & Networking',
  'industrial-iot': 'Industrial IoT',
};

export const REGIONS: Record<string, string> = {
  europe: 'Europe',
  'north-america': 'North America',
  asia: 'Asia',
  'middle-east': 'Middle East',
  oceania: 'Oceania',
  africa: 'Africa',
  'south-america': 'South America',
};

export type PortfolioKind = 'project' | 'research';

export interface PortfolioItem {
  id: string;
  title: string;
  slug: string;
  /** Article HTML, without the "Client: … / Country: …" lines it starts with */
  content: string;
  /** The text's opening "Project category / type / client / country" lines */
  project_category?: string;
  project_type?: string;
  client?: string;
  client_logo?: string;
  country?: string;
  /** Slugs, e.g. "europe" / "access-control"; labels in REGIONS / INDUSTRIES */
  region?: string;
  industry?: string;
  technologies: string[];
  gallery: { src: string; card?: string; blur?: string; alt: string }[];
  featured: boolean;
  order?: number;
  excerpt?: string;
  cover_image?: string;
  /** The CMS "card" size of the cover, for cards */
  cover_card?: string;
  cover_blur?: string;
  seo_title?: string;
  seo_description?: string;
  seo_image?: string;
  canonical_url?: string;
  no_index?: boolean;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

type PayloadProject = {
  id: string;
  title: string;
  slug: string;
  kind?: PortfolioKind;
  summary?: string | null;
  content_html?: string | null;
  featuredImage?: Media;
  gallery?: Media[] | null;
  client?: string | null;
  clientLogo?: Media;
  country?: string | null;
  region?: string | null;
  industry?: string | null;
  category?: string | null;
  technologies?: string[] | null;
  featured?: boolean | null;
  order?: number | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  seo?: {
    title?: string | null;
    description?: string | null;
    image?: Media;
    canonicalURL?: string | null;
    noIndex?: boolean | null;
  } | null;
};

const REGION_BY_COUNTRY: Record<string, string> = {
  'united kingdom': 'europe', uk: 'europe', italy: 'europe', france: 'europe', germany: 'europe',
  netherlands: 'europe', spain: 'europe', ireland: 'europe', estonia: 'europe',
  usa: 'north-america', 'united states': 'north-america', canada: 'north-america',
  'sri lanka': 'asia', india: 'asia', singapore: 'asia', australia: 'oceania',
};

const regionOf = (country?: string) =>
  country ? REGION_BY_COUNTRY[country.trim().toLowerCase().replace(/\.$/, '')] : undefined;

const toItem = (doc: PayloadProject): PortfolioItem => {
  const { facts, body } = splitProjectFacts(doc.content_html ?? '');
  const country = doc.country?.trim() || facts.country;
  return {
    id: doc.id,
    title: doc.title,
    slug: doc.slug,
    content: body,
    excerpt: doc.summary?.trim() || doc.seo?.description?.trim() || undefined,
    project_category: doc.category?.trim() || facts.category,
    project_type: facts.type,
    client: doc.client?.trim() || facts.client,
    client_logo: mediaSizeUrl(doc.clientLogo, 'thumbnail'),
    country,
    region: doc.region || regionOf(country),
    industry: doc.industry || undefined,
    technologies: doc.technologies ?? [],
    gallery: (doc.gallery ?? []).flatMap((media) => {
      const src = mediaUrl(media);
      return src && typeof media === 'object' && media
        ? [{ src, card: mediaSizeUrl(media, 'card'), blur: mediaBlur(media), alt: (media as { alt?: string }).alt || doc.title }]
        : [];
    }),
    featured: Boolean(doc.featured),
    order: doc.order ?? undefined,
    cover_image: mediaUrl(doc.featuredImage) ?? mediaUrl(doc.seo?.image),
    cover_card: mediaSizeUrl(doc.featuredImage, 'card') ?? mediaSizeUrl(doc.seo?.image, 'card'),
    cover_blur: mediaBlur(doc.featuredImage) ?? mediaBlur(doc.seo?.image),
    seo_title: doc.seo?.title?.trim() || undefined,
    seo_description: doc.seo?.description?.trim() || doc.summary?.trim() || undefined,
    seo_image: mediaUrl(doc.seo?.image),
    canonical_url: doc.seo?.canonicalURL?.trim() || undefined,
    no_index: Boolean(doc.seo?.noIndex),
    published_at: doc.publishedAt ?? undefined,
    created_at: doc.publishedAt ?? doc.createdAt,
    updated_at: doc.updatedAt,
  };
};

// Featured first, then by the CMS "order" number, then newest
const byOrder = (a: PortfolioItem, b: PortfolioItem) =>
  Number(b.featured) - Number(a.featured) ||
  (a.order ?? Infinity) - (b.order ?? Infinity) ||
  b.created_at.localeCompare(a.created_at);

// ---- Old backend (used only while the CMS has no items of that type) ----

const OLD_API = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '');
const oldPath = (kind: PortfolioKind) => (kind === 'research' ? 'research' : 'projects');

type OldItem = { id: string; title: string; slug: string; content: string; cover_image?: string; published?: boolean; published_at?: string; created_at: string; updated_at: string };

// Old items get the same shape, with the facts read from their text
const fromOld = (old: OldItem): PortfolioItem =>
  toItem({
    id: old.id,
    title: old.title,
    slug: old.slug,
    content_html: old.content,
    featuredImage: old.cover_image ? { url: old.cover_image } : undefined,
    publishedAt: old.published_at || old.created_at,
    createdAt: old.created_at,
    updatedAt: old.updated_at,
  });

const oldFetch = async <T>(path: string, init?: RequestInit): Promise<T | null> => {
  if (!OLD_API) return null;
  try {
    const res = await fetch(`${OLD_API}/api/v1/public/${path}`, init);
    if (!res.ok) return null;
    const body = (await res.json()) as { status?: string; data?: T };
    return body.status === 'success' ? (body.data ?? null) : null;
  } catch (err) {
    console.warn(`Old portfolio API failed: ${path}`, err);
    return null;
  }
};

// ---- Public ----

/** URL-safe version of a slug; old items had commas in their slugs */
export const cleanPortfolioSlug = (slug: string): string =>
  decodeURIComponent(slug).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Published items of one type, newest first. */
export const getPortfolio = async (kind: PortfolioKind, init?: RequestInit): Promise<PortfolioItem[]> => {
  try {
    const tenant = await tenantQuery(init);
    if (tenant) {
      const { docs } = await cmsFetch<{ docs: PayloadProject[] }>(
        `projects?${tenant}&where[kind][equals]=${kind}&depth=1&limit=100&sort=-publishedAt`,
        init,
      );
      if (docs.length) return docs.map(toItem).sort(byOrder);
    }
  } catch (err) {
    console.warn(`CMS portfolio (${kind}) failed, using the old API`, err);
  }
  return ((await oldFetch<OldItem[]>(`${oldPath(kind)}?published=true`, init)) ?? []).map(fromOld);
};

/** One published item by slug, or null. Accepts old slugs (with commas) too. */
export const getPortfolioItem = async (
  kind: PortfolioKind,
  slug: string,
  init?: RequestInit,
): Promise<PortfolioItem | null> => {
  try {
    const tenant = await tenantQuery(init);
    if (tenant) {
      const { docs } = await cmsFetch<{ docs: PayloadProject[] }>(
        `projects?${tenant}&where[kind][equals]=${kind}&where[slug][equals]=${encodeURIComponent(cleanPortfolioSlug(slug))}&depth=1&limit=1`,
        init,
      );
      if (docs[0]) return toItem(docs[0]);
    }
  } catch (err) {
    console.warn(`CMS portfolio item (${kind}/${slug}) failed, using the old API`, err);
  }
  const old = await oldFetch<OldItem>(`${oldPath(kind)}/${encodeURIComponent(decodeURIComponent(slug))}`, init);
  return old && old.published !== false ? fromOld(old) : null;
};

// ---- Testimonials ----

export interface PortfolioTestimonial {
  id: string;
  quote: string;
  name: string;
  role?: string;
  company?: string;
  photo?: string;
  company_logo?: string;
  video_url?: string;
  project_id?: string;
}

type PayloadTestimonial = {
  id: string;
  quote: string;
  name: string;
  role?: string | null;
  company?: string | null;
  photo?: Media;
  companyLogo?: Media;
  videoUrl?: string | null;
  project?: string | { id: string } | null;
};

/** Testimonials for the portfolio page, or only those linked to one project. */
export const getTestimonials = async (
  options: { projectId?: string } = {},
  init?: RequestInit,
): Promise<PortfolioTestimonial[]> => {
  try {
    const tenant = await tenantQuery(init);
    if (!tenant) return [];
    const filter = options.projectId
      ? `where[project][equals]=${encodeURIComponent(options.projectId)}`
      : 'where[showOnPortfolio][equals]=true';
    const { docs } = await cmsFetch<{ docs: PayloadTestimonial[] }>(
      `testimonials?${tenant}&${filter}&depth=1&limit=50&sort=order`,
      init,
    );
    return docs.map((doc) => ({
      id: doc.id,
      quote: doc.quote,
      name: doc.name,
      role: doc.role || undefined,
      company: doc.company || undefined,
      photo: mediaSizeUrl(doc.photo, 'thumbnail'),
      company_logo: mediaSizeUrl(doc.companyLogo, 'thumbnail'),
      video_url: doc.videoUrl?.trim() || undefined,
      project_id: typeof doc.project === 'object' && doc.project ? doc.project.id : doc.project || undefined,
    }));
  } catch (err) {
    // The Testimonials collection may not exist yet on an older CMS
    console.warn('CMS testimonials failed', err);
    return [];
  }
};
