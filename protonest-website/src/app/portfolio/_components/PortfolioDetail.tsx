import type { Metadata } from "next";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";

import { articleFont } from "@/app/blog/[slug]/fonts";
import "@/app/blog/[slug]/article.css";
import FinalCTA from "@/app/components/final-cta";
import Footer from "@/app/components/footer";
import Navbar from "@/app/components/navbar";
import BackLink from "@/app/components/back-link";
import FeaturedTestimonial from "@/app/components/featured-testimonial";
import { enhanceArticleHtml } from "@/lib/article-html";
import { BLOG_EDGE_PADDING } from "@/lib/blog-layout";
import { CMS_URL, skipImageOptimization } from "@/lib/cms-blogs";
import { getPortfolio, getPortfolioItem, INDUSTRIES, type PortfolioItem } from "@/lib/cms-portfolio";
import { STYLE } from "@/lib/site-styles";
import CountryFlag from "./CountryFlag";
import { itemExcerpt, itemHref, logoHeightClass, removeSection, WORDMARK_LOGO } from "./portfolio-ui";

// The case-study page: /resources/portfolio/[slug] (served from src/app/portfolio/project/[slug])
// Order: back link, title, facts row (Client, Location, Industry, Duration), large image, body.
// The body uses the Blog article styles so both read the same.

const fetchInit = { next: { revalidate: 60 } };

export const portfolioStaticParams = async () => {
  const items = await getPortfolio("project", fetchInit).catch(() => []);
  return items.map((item) => ({ slug: item.slug }));
};

export const portfolioMetadata = async (slug: string): Promise<Metadata> => {
  const item = await getPortfolioItem("project", slug, fetchInit).catch(() => null);
  if (!item) return { title: "Case study | Protonest" };

  const canonical = item.canonical_url || `https://protonest.co${itemHref(item.slug)}`;
  const title = item.seo_title || `${item.title} | Protonest`;
  const description = item.seo_description || itemExcerpt(item, 160);
  const image = item.seo_image || item.cover_image;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: item.no_index ? { index: false, follow: true } : undefined,
    openGraph: { type: "article", url: canonical, title, description, images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
};

// One fact: label above, value below. Divider between facts from 640px; stacked on phones.
const Fact = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="py-4 sm:border-l sm:border-[#e5e5e5] sm:px-6 sm:py-5 sm:first:border-l-0 sm:first:pl-0">
    <dt className="font-poppins text-[13px] font-medium text-[#999999]">{label}</dt>
    <dd className="mt-2 flex min-h-8 items-center gap-2.5 font-montserrat text-[18px] font-medium text-[#333333]">{children}</dd>
  </div>
);

// `previewItem`: an unpublished draft shown in the editors' preview (resources/portfolio/preview)
export default async function PortfolioDetail({ slug, previewItem }: { slug?: string; previewItem?: PortfolioItem }) {
  const item = previewItem ?? (slug ? await getPortfolioItem("project", slug, fetchInit) : null);
  if (!item) notFound();
  // Old links had commas in the slug; send them to the clean address
  if (!previewItem && slug && item.slug !== decodeURIComponent(slug)) permanentRedirect(itemHref(item.slug));

  // The approved "Client Success Stories" quote and video (home page) belongs to Entryphone. It is
  // shown once, below the text, so the text's own "Client Testimonial" section is left out there.
  const showSuccessStory = /entryphone/i.test(item.client ?? "");
  const industry = item.industry ? INDUSTRIES[item.industry] : undefined;
  // A summary written in the CMS opens the body as "Project overview"
  const summary = item.excerpt && !/^\**\s*project (category|type)/i.test(item.excerpt) ? item.excerpt : undefined;
  const content = showSuccessStory ? removeSection(item.content, /^client testimonials?$/i) : item.content;
  const html = enhanceArticleHtml(content, CMS_URL);

  const facts = [
    (item.client_logo || item.client) && (
      <Fact key="client" label="Client">
        {/* A round badge logo (like Perseo's) is too small to read alone, so the name goes next to it.
            Logos that already spell out the name (wordmarks) are shown alone. */}
        <span className="inline-flex items-center gap-3">
          {item.client_logo && (
            <Image
              src={item.client_logo}
              alt=""
              width={160}
              height={36}
              unoptimized={skipImageOptimization(item.client_logo)}
              className={`${logoHeightClass(item.client_logo, "detail")} w-auto max-w-[140px] shrink-0 object-contain object-left`}
            />
          )}
          {!(item.client_logo && WORDMARK_LOGO.test(item.client_logo)) && item.client}
        </span>
      </Fact>
    ),
    item.country && (
      <Fact key="location" label="Location">
        <CountryFlag code={item.country_code} country={item.country} />
      </Fact>
    ),
    industry && (
      <Fact key="industry" label="Industry">
        {industry}
      </Fact>
    ),
    // Only shown once the duration is confirmed and entered in the CMS
    item.duration && (
      <Fact key="duration" label="Duration">
        {item.duration}
      </Fact>
    ),
  ].filter(Boolean);

  return (
    <div className="overflow-x-hidden bg-white">
      <Navbar />

      <main className={`${articleFont.variable} article-page w-full ${BLOG_EDGE_PADDING} pb-20 pt-10 lg:pt-14`}>
        <div className="mx-auto w-full max-w-[1100px]">
          <BackLink href="/resources/portfolio" label="Back to portfolio" />

          <h1 className={`mt-8 ${STYLE.articleTitle}`}>{item.title}</h1>

          {facts.length > 0 && (
            <dl
              className={`mt-8 grid grid-cols-1 divide-y divide-[#e5e5e5] border-y border-[#e5e5e5] sm:divide-y-0 ${
                facts.length >= 4 ? "sm:grid-cols-2 lg:grid-cols-4" : facts.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
              }`}
            >
              {facts}
            </dl>
          )}

          {item.cover_image && (
            <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#f1f0f6]">
              <Image
                src={item.cover_image}
                alt={item.title}
                fill
                sizes="(min-width: 1140px) 1100px, 100vw"
                priority
                placeholder={item.cover_blur ? "blur" : "empty"}
                blurDataURL={item.cover_blur}
                unoptimized={skipImageOptimization(item.cover_image)}
                className="object-contain"
              />
            </div>
          )}

          <div className="mx-auto mt-12 max-w-[760px] lg:mt-16">
            {summary && (
              <section className="mb-10">
                <h2 className="font-montserrat text-[24px] font-medium leading-tight text-[#333333] sm:text-[28px]">Project overview</h2>
                <p className="blog-article mt-4">{summary}</p>
              </section>
            )}

            <div className="blog-article" dangerouslySetInnerHTML={{ __html: html }} />

            {item.gallery.length > 0 && (
              <section className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {item.gallery.map((photo) => (
                  <div key={photo.src} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#f1f0f6]">
                    <Image
                      src={photo.card || photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(min-width: 640px) 380px, 100vw"
                      placeholder={photo.blur ? "blur" : "empty"}
                      blurDataURL={photo.blur}
                      unoptimized={skipImageOptimization(photo.src)}
                      className="object-cover"
                    />
                  </div>
                ))}
              </section>
            )}

          </div>
        </div>
      </main>

      {showSuccessStory && <FeaturedTestimonial />}

      <FinalCTA />
      <Footer />
    </div>
  );
}
