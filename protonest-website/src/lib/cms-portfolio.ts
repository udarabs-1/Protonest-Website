// Portfolio (client projects) from Protonest CMS, in the shape the portfolio pages use.
// Only the CMS is used: the old backend (api.protonest.co) had placeholder entries.

import { cmsFetch, mediaBlur, mediaSizeUrl, mediaUrl, moveToResources, tenantQuery, type Media } from './cms-blogs';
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
  /** Client logo: uploaded in the CMS, or an approved logo from the website (see APPROVED_LOGOS) */
  client_logo?: string;
  /** Full country name, e.g. "United Kingdom" (never "UK") */
  country?: string;
  /** Two-letter code for the flag, e.g. "gb" */
  country_code?: string;
  /** Project duration, only when confirmed in the CMS */
  duration?: string;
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
  /** False for an unpublished draft (only seen in the editors' preview) */
  published: boolean;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export type PayloadProject = {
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
  duration?: string | null;
  technologies?: string[] | null;
  featured?: boolean | null;
  order?: number | null;
  publishedAt?: string | null;
  _status?: 'draft' | 'published' | null;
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

// Short names in the texts and CMS → full country name, and its flag code
const COUNTRIES: Record<string, [name: string, code: string]> = {
  uk: ['United Kingdom', 'gb'], 'united kingdom': ['United Kingdom', 'gb'], england: ['United Kingdom', 'gb'],
  usa: ['United States', 'us'], us: ['United States', 'us'], 'united states': ['United States', 'us'],
  'united states of america': ['United States', 'us'],
  italy: ['Italy', 'it'], france: ['France', 'fr'], germany: ['Germany', 'de'], netherlands: ['Netherlands', 'nl'],
  spain: ['Spain', 'es'], ireland: ['Ireland', 'ie'], estonia: ['Estonia', 'ee'], canada: ['Canada', 'ca'],
  'sri lanka': ['Sri Lanka', 'lk'], india: ['India', 'in'], singapore: ['Singapore', 'sg'], australia: ['Australia', 'au'],
};

const REGION_BY_CODE: Record<string, string> = {
  gb: 'europe', it: 'europe', fr: 'europe', de: 'europe', nl: 'europe', es: 'europe', ie: 'europe', ee: 'europe',
  us: 'north-america', ca: 'north-america', lk: 'asia', in: 'asia', sg: 'asia', au: 'oceania',
};

const countryOf = (raw?: string) => {
  const key = raw?.trim().toLowerCase().replace(/\./g, '');
  const known = key ? COUNTRIES[key] : undefined;
  return { name: known?.[0] ?? (raw?.trim() || undefined), code: known?.[1] };
};

/** Client logos approved for the website (files in /public). Other clients show their name as text. */
const APPROVED_LOGOS: [RegExp, string][] = [
  [/entryphone/i, '/protonest-client-entryphone.svg'],
  [/perseo/i, '/protonest-client-perseo.svg'],
  // Clean'box wordmark from 1001cleanbox.com (tagline cropped off)
  [/1001\s*clean\s*box|clean'?box/i, '/protonest-client-1001cleanbox.png'],
];

const approvedLogo = (client?: string) => (client ? APPROVED_LOGOS.find(([name]) => name.test(client))?.[1] : undefined);

export const toItem = (doc: PayloadProject): PortfolioItem => {
  const { facts, body } = splitProjectFacts(doc.content_html ?? '');
  const country = countryOf(doc.country?.trim() || facts.country);
  const client = doc.client?.trim() || facts.client;
  return {
    id: doc.id,
    title: doc.title,
    slug: doc.slug,
    content: body,
    excerpt: doc.summary?.trim() || doc.seo?.description?.trim() || undefined,
    project_category: doc.category?.trim() || facts.category,
    project_type: facts.type,
    client,
    client_logo: mediaUrl(doc.clientLogo) ?? approvedLogo(client),
    country: country.name,
    country_code: country.code,
    duration: doc.duration?.trim() || undefined,
    region: doc.region || (country.code ? REGION_BY_CODE[country.code] : undefined),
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
    canonical_url: moveToResources(doc.seo?.canonicalURL),
    no_index: Boolean(doc.seo?.noIndex),
    published: doc._status !== 'draft',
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

// Until an item is marked Featured or given an order in the CMS, Entryphone leads the list
const sortPortfolio = (items: PortfolioItem[]): PortfolioItem[] => {
  const sorted = [...items].sort(byOrder);
  if (sorted.some((item) => item.featured || item.order != null)) return sorted;
  const lead = sorted.findIndex((item) => /entryphone/i.test(item.client ?? item.title));
  return lead > 0 ? [sorted[lead], ...sorted.slice(0, lead), ...sorted.slice(lead + 1)] : sorted;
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
      const kindFilter = kind ? `&where[kind][equals]=${kind}` : '';
      const { docs } = await cmsFetch<{ docs: PayloadProject[] }>(
        `projects?${tenant}${kindFilter}&depth=1&limit=100&sort=-publishedAt`,
        init,
      ).catch(() =>
        // The CMS may not have a "kind" field — retry without it
        cmsFetch<{ docs: PayloadProject[] }>(
          `projects?${tenant}&depth=1&limit=100&sort=-publishedAt`,
          init,
        ),
      );
      return sortPortfolio(docs.map(toItem));
    }
  } catch (err) {
    console.error(`CMS portfolio (${kind}) failed`, err);
  }
  return [];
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
      const slugEnc = encodeURIComponent(cleanPortfolioSlug(slug));
      const kindFilter = kind ? `&where[kind][equals]=${kind}` : '';
      const { docs } = await cmsFetch<{ docs: PayloadProject[] }>(
        `projects?${tenant}${kindFilter}&where[slug][equals]=${slugEnc}&depth=1&limit=1`,
        init,
      ).catch(() =>
        cmsFetch<{ docs: PayloadProject[] }>(
          `projects?${tenant}&where[slug][equals]=${slugEnc}&depth=1&limit=1`,
          init,
        ),
      );
      if (docs[0]) return toItem(docs[0]);
    }
  } catch (err) {
    console.error(`CMS portfolio item (${kind}/${slug}) failed`, err);
  }
  return null;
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
