'use client';

import Footer from "@/app/components/footer";
import Navbar from "@/app/components/navbar";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import ResourceHeader from '../components/resource-header';
import { STYLE } from '@/lib/site-styles';
import NewsletterSubscription from "../components/newsletter-subscription";
import { skipImageOptimization } from "@/lib/cms-blogs";
import { BLOG_EDGE_PADDING, BLOG_EDGE_WIDTH } from "@/lib/blog-layout";

export interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  cover_image?: string;
  cover_card?: string;
  cover_blur?: string;
  categories: string[];
  author: string;
  author_role?: string;
  author_photo?: string;
  published: boolean;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

const blogJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://protonest.co/#organization",
      name: "Protonest",
      url: "https://protonest.co/",
      logo: {
        "@type": "ImageObject",
        url: "https://protonest.co/logo.webp",
      },
      description:
        "Protonest provides IoT development services for global startups, companies, and businesses across access control, manufacturing, and other industries.",
      sameAs: [
        "https://lk.linkedin.com/company/protonestiot",
        "https://www.youtube.com/channel/UCe-RO03jOqiEAClVACUno2A/about",
        "https://x.com/ProtonestIoT",
        "https://www.facebook.com/profile.php?id=61562590660146",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://protonest.co/#website",
      url: "https://protonest.co/",
      name: "Protonest",
      publisher: {
        "@id": "https://protonest.co/#organization",
      },
      inLanguage: "en",
    },
    {
      "@type": "CollectionPage",
      "@id": "https://protonest.co/resources/blog#webpage",
      url: "https://protonest.co/resources/blog",
      name: "Blog | Protonest",
      description:
        "Read the Protonest IoT blog for practical articles, guides, reliability tests, and product development insights.",
      isPartOf: {
        "@id": "https://protonest.co/#website",
      },
      about: {
        "@id": "https://protonest.co/#organization",
      },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: "https://protonest.co/og-image-home.png",
        width: 1200,
        height: 630,
        caption: "Protonest IoT blog articles and product development insights",
      },
      breadcrumb: {
        "@id": "https://protonest.co/resources/blog#breadcrumb",
      },
      inLanguage: "en",
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://protonest.co/resources/blog#breadcrumb",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://protonest.co/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blog",
          item: "https://protonest.co/resources/blog",
        },
      ],
    },
  ],
};

const BlogJsonLd = () => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(blogJsonLd).replace(/</g, "\\u003c"),
    }}
  />
);

const toText = (html: string) =>
  html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

const extractExcerpt = (htmlContent: string, maxLength: number = 160): string => {
  const text = toText(htmlContent);
  if (text.length <= maxLength) return text;
  const truncated = text.substring(0, maxLength);
  const lastSpaceIndex = truncated.lastIndexOf(' ');
  return (lastSpaceIndex > -1 ? truncated.substring(0, lastSpaceIndex) : truncated) + '…';
};

const calculateReadTime = (content: string): string => {
  const minutes = Math.max(1, Math.ceil(toText(content).split(' ').length / 200));
  return `${minutes} min read`;
};

// Same time zone on the server and in the browser, so the date never changes after loading
const formatDate = (date?: string) =>
  date
    ? new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Colombo' })
    : '';

// Grid cards start from the CMS's smaller "card" copy (768 px), so the first load is quick;
// the featured post uses the original. A blurred preview shows until the picture arrives.
const Cover = ({ blog, sizes, priority = false, eager = false }: { blog: Blog; sizes: string; priority?: boolean; eager?: boolean }) => {
  const src = priority ? blog.cover_image : blog.cover_card || blog.cover_image;
  return (
  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#ececeb] bg-[#f7f7f5]">
    {src ? (
      <Image
        src={src}
        unoptimized={skipImageOptimization(src)}
        alt={blog.title}
        fill
        sizes={sizes}
        priority={priority}
        // The first row starts loading with the page instead of waiting until it is scrolled to
        loading={priority ? undefined : eager ? 'eager' : 'lazy'}
        placeholder={blog.cover_blur ? 'blur' : 'empty'}
        blurDataURL={blog.cover_blur}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    ) : (
      <Image src="/logo-mark.png" alt="" fill sizes="120px" className="object-contain p-12 opacity-40" />
    )}
  </div>
  );
};

/** Which list this is. The same page is used for the Blog and for News. */
export type ListSection = {
  /** e.g. "/resources/blog" or "/resources/news" */
  basePath: string;
  /** Title: grey part, then gradient part, e.g. "Blog" + "Articles" */
  titlePlain: string;
  titleGradient: string;
  intro: string;
  /** Search box label, e.g. "Search the blog" */
  searchLabel: string;
  /** Placeholder in the search box */
  searchPlaceholder: string;
  /** Plural word for the items, e.g. "posts" or "news articles" */
  itemsLabel: string;
  /** Blog cards show the author; News cards only the date */
  showAuthor: boolean;
  /** Blog's structured data for search engines (News pages have their own metadata) */
  blogJsonLd: boolean;
};

export const BLOG_LIST_SECTION: ListSection = {
  basePath: '/resources/blog',
  titlePlain: 'Blog',
  titleGradient: 'Articles',
  intro: 'Explore the latest articles from Protonest.',
  searchLabel: 'Search the blog',
  searchPlaceholder: 'Search articles',
  itemsLabel: 'posts',
  showAuthor: true,
  blogJsonLd: true,
};

// Same sizes as the article page: author 15px, date 13px. News shows only the date.
const Byline = ({ blog, showAuthor = true }: { blog: Blog; showAuthor?: boolean }) =>
  !showAuthor ? (
    <p className="mt-5 font-poppins text-[13px] text-[#999999]">
      <time dateTime={blog.published_at || blog.created_at}>{formatDate(blog.published_at || blog.created_at)}</time>
    </p>
  ) : (
  <div className="mt-5 flex items-center gap-3 font-poppins text-[13px] text-[#999999]">
    <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-[#ececeb] bg-white">
      {blog.author_photo ? (
        <Image src={blog.author_photo} unoptimized={skipImageOptimization(blog.author_photo)} alt="" fill sizes="28px" className="object-cover" />
      ) : (
        <Image src="/logo-mark.png" alt="" fill sizes="28px" className="object-contain p-1" />
      )}
    </span>
    <span className="truncate">
      <span className="text-[14px] font-medium text-[#333333]">{blog.author}</span>
      {' · '}
      {formatDate(blog.published_at || blog.created_at)}
      {' · '}
      {calculateReadTime(blog.content)}
    </span>
  </div>
  );

// The newest post, shown large above the grid
const FeaturedCard = ({ blog, section }: { blog: Blog; section: ListSection }) => (
  <Link href={`${section.basePath}/${blog.slug}`} className="group grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-12">
    <Cover blog={blog} sizes="(max-width: 768px) 100vw, 700px" priority />
    <div>
      {blog.categories?.[0] && <p className={STYLE.label}>{blog.categories[0]}</p>}
      <h2 className="mt-3 font-montserrat text-[24px] font-medium leading-snug text-[#333333] transition-colors group-hover:text-[#5530FA] sm:text-[30px]">
        {blog.title}
      </h2>
      <p className={`mt-4 line-clamp-3 ${STYLE.intro}`}>{blog.excerpt || extractExcerpt(blog.content, 220)}</p>
      <Byline blog={blog} showAuthor={section.showAuthor} />
    </div>
  </Link>
);

const BlogCard = ({ blog, section, eager = false }: { blog: Blog; section: ListSection; eager?: boolean }) => (
  <Link href={`${section.basePath}/${blog.slug}`} className="group flex h-full flex-col">
    <Cover blog={blog} eager={eager} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px" />
    {blog.categories?.[0] && <p className={`mt-5 ${STYLE.label}`}>{blog.categories[0]}</p>}
    <h3 className="mt-2 font-montserrat text-[21px] font-medium leading-snug text-[#333333] transition-colors group-hover:text-[#5530FA] xl:text-[25px]">
      {blog.title}
    </h3>
    <p className={`mt-3 line-clamp-3 ${STYLE.small}`}>{blog.excerpt || extractExcerpt(blog.content)}</p>
    <div className="mt-auto">
      <Byline blog={blog} showAuthor={section.showAuthor} />
    </div>
  </Link>
);

// The blog list. The server page (page.tsx) loads the posts and categories from the CMS, so the
// list is in the page HTML that search engines read; filtering and search happen here.
export default function BlogList({
  initialBlogs,
  categories,
  section = BLOG_LIST_SECTION,
}: {
  initialBlogs: Blog[];
  categories: string[];
  section?: ListSection;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAllBlogs, setShowAllBlogs] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Only categories that have posts, in the CMS order
  const usedCategories = useMemo(
    () => categories.filter((category) => initialBlogs.some((blog) => blog.categories.includes(category))),
    [categories, initialBlogs],
  );

  const filteredBlogs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return initialBlogs.filter(
      (blog) =>
        (!selectedCategory || blog.categories.includes(selectedCategory)) &&
        (!term || blog.title.toLowerCase().includes(term) || toText(blog.content).toLowerCase().includes(term)),
    );
  }, [initialBlogs, selectedCategory, searchTerm]);

  // The newest post is featured on the main view; filtering or searching shows a plain grid
  const featured = !selectedCategory && !searchTerm.trim() ? filteredBlogs[0] : undefined;
  const gridBlogs = featured ? filteredBlogs.slice(1) : filteredBlogs;
  const limit = isMobile ? 4 : 9;
  const visibleBlogs = showAllBlogs ? gridBlogs : gridBlogs.slice(0, limit);

  const selectCategory = useCallback((category: string | null) => {
    setSelectedCategory(category);
    setShowAllBlogs(false);
  }, []);

  const tabClass = (active: boolean) =>
    `-mb-px shrink-0 whitespace-nowrap border-b-2 pb-3 font-poppins text-[14px] transition-colors ${
      active ? 'border-[#5530FA] font-medium text-[#5530FA]' : 'border-transparent text-[#6C6C6C] hover:text-[#333333]'
    }`;

  return (
    <div className="overflow-x-hidden bg-white">
      {section.blogJsonLd && <BlogJsonLd />}
      <Navbar />
      <main className={`w-full ${BLOG_EDGE_PADDING} pt-12 pb-20 lg:pt-16 font-montserrat`}>
        {/* Same side space and width as the navbar: phone/tablet navbar below 1024px, desktop navbar above */}
        <div className={BLOG_EDGE_WIDTH}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          {/* Same title and intro as Portfolio and News */}
          <ResourceHeader plain={section.titlePlain} gradient={section.titleGradient} intro={section.intro} />

          {/* The site's search field style (white, rounded, soft shadow, search icon on the right) */}
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative h-[50px] w-full shrink-0 overflow-hidden rounded-[20px] bg-white shadow-[5px_5px_20px_0px_rgba(0,0,0,0.10)] md:max-w-[420px] lg:w-[340px] lg:max-w-none">
            <Image src="/search.svg" alt="" width={20} height={20} className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowAllBlogs(false);
              }}
              aria-label={section.searchLabel}
              placeholder={section.searchPlaceholder}
              className="h-full w-full bg-transparent pl-6 pr-12 font-poppins text-sm text-[#6c6c6c] placeholder:text-[#6c6c6c]/70 focus:outline-none"
            />
          </form>
        </div>

        {/* Category tabs; they scroll sideways when there are many. Hidden when there are no categories (News). */}
        {usedCategories.length > 0 ? (
        <nav aria-label="Blog categories" className="mt-12 flex gap-7 overflow-x-auto border-b border-[#ececeb] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button type="button" onClick={() => selectCategory(null)} className={tabClass(!selectedCategory)}>
            All posts
          </button>
          {usedCategories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => selectCategory(selectedCategory === category ? null : category)}
              className={tabClass(selectedCategory === category)}
            >
              {category}
            </button>
          ))}
        </nav>
        ) : (
          <div className="mt-12 border-b border-[#ececeb]" />
        )}

        {filteredBlogs.length === 0 && (
          <div className="py-24 text-center">
            <p className={STYLE.intro}>
              {searchTerm.trim()
                ? `No articles found for "${searchTerm.trim()}".`
                : selectedCategory
                  ? `No articles in "${selectedCategory}" yet.`
                  : `No ${section.itemsLabel} yet. Check back soon.`}
            </p>
            {(searchTerm || selectedCategory) && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  selectCategory(null);
                }}
                className="mt-6 h-[45px] px-8 gradient-button font-poppins text-[14px]"
              >
                Show all {section.itemsLabel}
              </button>
            )}
          </div>
        )}

        {featured && (
          <section className="mt-12" aria-label="Latest post">
            <FeaturedCard blog={featured} section={section} />
          </section>
        )}

        {visibleBlogs.length > 0 && (
          <section
            aria-label={selectedCategory ? `${selectedCategory} posts` : 'All posts'}
            className={`grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3 ${featured ? 'mt-16 border-t border-[#ececeb] pt-14' : 'mt-12'}`}
          >
            {visibleBlogs.map((blog, i) => (
              <BlogCard key={blog.id} blog={blog} section={section} eager={i < 3} />
            ))}
          </section>
        )}

        {gridBlogs.length > limit && (
          <div className="mt-14 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllBlogs((prev) => !prev)}
              aria-expanded={showAllBlogs}
              className="h-[45px] min-w-[180px] px-8 gradient-button font-poppins text-[14px] lg:h-[50px] lg:text-[15px] xl:text-[16px]"
            >
              {showAllBlogs ? `Show fewer ${section.itemsLabel}` : `Show all ${gridBlogs.length} ${section.itemsLabel}`}
            </button>
          </div>
        )}

        <div className="mt-20">
          <NewsletterSubscription />
        </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
