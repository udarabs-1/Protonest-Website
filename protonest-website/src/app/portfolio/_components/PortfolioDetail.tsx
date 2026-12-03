import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import FinalCTA from "@/app/components/final-cta";
import Footer from "@/app/components/footer";
import Navbar from "@/app/components/navbar";
import TestimonialVideoPlayer from "@/app/components/testimonial-video-player";
import { enhanceArticleHtml, htmlToText } from "@/lib/article-html";
import { CMS_URL, skipImageOptimization } from "@/lib/cms-blogs";
import {
  getPortfolio,
  getPortfolioItem,
  getTestimonials,
  INDUSTRIES,
  REGIONS,
  type PortfolioItem,
  type PortfolioKind,
} from "@/lib/cms-portfolio";
import { itemExcerpt, itemHref, PAGE_EDGE } from "./portfolio-ui";
import "./portfolio.css";

// Shared by /portfolio/project/[slug] and /portfolio/research/[slug]

const LABELS = {
  project: { one: "Project", many: "projects" },
  research: { one: "Research", many: "research" },
} as const;

const fetchInit = { next: { revalidate: 60 } };

const formatDate = (dateString: string): string =>
  new Date(dateString).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

const readTime = (html: string): string =>
  `${Math.max(1, Math.ceil(htmlToText(html).split(/\s+/).filter(Boolean).length / 200))} min read`;

export const portfolioStaticParams = async (kind: PortfolioKind) => {
  const items = await getPortfolio(kind, fetchInit).catch(() => []);
  return items.map((item) => ({ slug: item.slug }));
};

export const portfolioMetadata = async (kind: PortfolioKind, slug: string): Promise<Metadata> => {
  const item = await getPortfolioItem(kind, slug, fetchInit).catch(() => null);
  if (!item) return { title: `${LABELS[kind].one} | Protonest` };

  const canonical = item.canonical_url || `https://protonest.co${itemHref(kind, item.slug)}`;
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

const MetaItem = ({ label, value }: { label: string; value?: string }) =>
  value ? (
    <span className="whitespace-nowrap">
      <span className="font-semibold text-[#3b3b45]">{label}:</span> {value}
    </span>
  ) : null;

const FactRow = ({ label, children }: { label: string; children?: React.ReactNode }) =>
  children ? (
    <div className="border-t border-black/[0.06] py-4 first:border-t-0 first:pt-0">
      <dt className="font-poppins text-[12px] font-medium uppercase tracking-[0.08em] text-[#8a8a95]">{label}</dt>
      <dd className="mt-1.5 font-poppins text-[15px] leading-snug text-[#3b3b45]">{children}</dd>
    </div>
  ) : null;

const MoreCard = ({ item, kind }: { item: PortfolioItem; kind: PortfolioKind }) => {
  const src = item.cover_card || item.cover_image;
  const industry = item.industry ? INDUSTRIES[item.industry] : undefined;
  return (
    <Link href={itemHref(kind, item.slug)} className="group block">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-[#f1f0f6]">
        {src && (
          <Image
            src={src}
            alt={item.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            placeholder={item.cover_blur ? "blur" : "empty"}
            blurDataURL={item.cover_blur}
            unoptimized={skipImageOptimization(src)}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        )}
      </div>
      <p className="mt-4 font-poppins text-[12px] font-medium uppercase tracking-[0.08em] text-[#8a8a95]">
        {[industry, item.country].filter(Boolean).join(" · ")}
      </p>
      <h3 className="mt-1.5 font-montserrat text-[18px] font-semibold leading-snug text-[#3b3b45] transition-colors group-hover:text-[#5530FA]">
        {item.title}
      </h3>
    </Link>
  );
};

export default async function PortfolioDetail({ kind, slug }: { kind: PortfolioKind; slug: string }) {
  const [item, all] = await Promise.all([
    getPortfolioItem(kind, slug, fetchInit),
    getPortfolio(kind, fetchInit).catch(() => []),
  ]);
  if (!item) notFound();
  // Old links had commas in the slug; send them to the clean address
  if (item.slug !== decodeURIComponent(slug)) permanentRedirect(itemHref(kind, item.slug));

  const testimonials = await getTestimonials({ projectId: item.id }, fetchInit);
  const testimonial = testimonials[0];

  const more = all.filter((other) => other.id !== item.id).slice(0, 3);
  const html = enhanceArticleHtml(item.content, CMS_URL);
  const industry = item.industry ? INDUSTRIES[item.industry] : undefined;
  const region = item.region ? REGIONS[item.region] : undefined;
  const hasFacts = Boolean(
    item.client || item.country || industry || item.project_category || item.project_type || item.technologies.length,
  );

  return (
    <div className="overflow-x-hidden bg-white">
      <Navbar />

      <main className={`${PAGE_EDGE} pb-16 pt-10 lg:pt-14`}>
        <Link
          href={kind === "research" ? "/portfolio#research" : "/portfolio"}
          className="inline-flex items-center gap-2 font-poppins text-[14px] font-medium text-[#6c6c6c] transition-colors hover:text-[#5530FA]"
        >
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 8H3M7 4 3 8l4 4" />
          </svg>
          Back to portfolio
        </Link>

        {/* Header */}
        <header className="mt-10 max-w-4xl lg:mt-14">
          {item.client_logo ? (
            <Image
              src={item.client_logo}
              alt={item.client || ""}
              width={160}
              height={40}
              unoptimized={skipImageOptimization(item.client_logo)}
              className="mb-6 h-9 w-auto object-contain"
            />
          ) : item.client ? (
            <p className="mb-5 font-montserrat text-[13px] font-semibold uppercase tracking-[0.14em] text-[#8a8a95]">
              {item.client}
            </p>
          ) : null}
          <h1 className="font-montserrat text-[30px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#2f2f38] sm:text-[38px] xl:text-[46px]">
            {item.title}
          </h1>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-poppins text-[13px] uppercase tracking-[0.04em] text-[#6c6c6c]">
            <MetaItem label="Industry" value={industry} />
            <MetaItem label="Location" value={item.country || region} />
            {kind === "research" ? (
              <MetaItem label="Read" value={readTime(item.content)} />
            ) : (
              <MetaItem label="Published" value={formatDate(item.published_at || item.created_at)} />
            )}
          </div>
        </header>

        {/* Cover */}
        {item.cover_image && (
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-[20px] bg-[#f1f0f6] lg:mt-14 lg:rounded-[28px]">
            <Image
              src={item.cover_image}
              alt={item.title}
              fill
              sizes="100vw"
              priority
              placeholder={item.cover_blur ? "blur" : "empty"}
              blurDataURL={item.cover_blur}
              unoptimized={skipImageOptimization(item.cover_image)}
              className="object-cover"
            />
          </div>
        )}

        {/* Text + facts */}
        <div
          className={`mt-12 grid grid-cols-1 gap-12 lg:mt-16 ${
            hasFacts ? "lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-20" : ""
          }`}
        >
          <article className="portfolio-prose min-w-0 max-w-[760px]" dangerouslySetInnerHTML={{ __html: html }} />

          {hasFacts && (
            <aside className="lg:sticky lg:top-36 lg:self-start">
              <div className="rounded-[22px] border border-black/[0.06] bg-[#faf9fd] p-6 lg:p-7">
                <h2 className="mb-5 font-montserrat text-[16px] font-semibold text-[#3b3b45]">Project facts</h2>
                <dl>
                  <FactRow label="Client">{item.client}</FactRow>
                  <FactRow label="Country">
                    {item.country && region && item.country !== region ? `${item.country}, ${region}` : item.country}
                  </FactRow>
                  <FactRow label="Industry">{industry}</FactRow>
                  <FactRow label="Project category">{item.project_category}</FactRow>
                  <FactRow label="Project type">{item.project_type}</FactRow>
                  <FactRow label="Technologies">
                    {item.technologies.length > 0 && (
                      <span className="flex flex-wrap gap-1.5">
                        {item.technologies.map((tech) => (
                          <span key={tech} className="rounded-full bg-white px-2.5 py-1 text-[12px] text-[#5b5b66] ring-1 ring-black/[0.06]">
                            {tech}
                          </span>
                        ))}
                      </span>
                    )}
                  </FactRow>
                </dl>
                <Link
                  href="/contact-us"
                  className="mt-6 flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-[#5530FA] to-[#F51DA5] font-poppins text-[14px] font-medium text-white transition-all duration-300 hover:from-[#F51DA5] hover:to-[#5530FA]"
                >
                  Discuss a similar project
                </Link>
              </div>
            </aside>
          )}
        </div>

        {/* Gallery */}
        {item.gallery.length > 0 && (
          <section className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-20 lg:gap-6">
            {item.gallery.map((photo) => (
              <div key={photo.src} className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#f1f0f6]">
                <Image
                  src={photo.card || photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  placeholder={photo.blur ? "blur" : "empty"}
                  blurDataURL={photo.blur}
                  unoptimized={skipImageOptimization(photo.src)}
                  className="object-cover"
                />
              </div>
            ))}
          </section>
        )}

        {/* Testimonial */}
        {testimonial && (
          <section className="mt-16 rounded-[28px] bg-gradient-to-br from-[#5530FA]/10 via-[#F51DA5]/6 to-[#6C9AE1]/10 p-2 lg:mt-24">
            <div
              className={`grid grid-cols-1 items-center gap-8 rounded-[24px] bg-white p-6 sm:p-10 lg:p-14 ${
                testimonial.video_url ? "lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14" : ""
              }`}
            >
              <figure>
                <svg aria-hidden="true" className="h-9 w-9 text-[#5530FA]/30" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9.6 6C6.5 7.3 4.5 10 4.5 13.4V18h6v-6h-3c0-2 1.2-3.6 3.1-4.4L9.6 6Zm9 0c-3.1 1.3-5.1 4-5.1 7.4V18h6v-6h-3c0-2 1.2-3.6 3.1-4.4L18.6 6Z" />
                </svg>
                <blockquote className="mt-5 font-montserrat text-[19px] font-medium leading-[1.6] text-[#3b3b45] lg:text-[22px]">
                  {testimonial.quote}
                </blockquote>
                <figcaption className="mt-7 font-poppins">
                  <span className="block text-[16px] font-semibold text-[#3b3b45]">{testimonial.name}</span>
                  <span className="text-[14px] text-[#8a8a95]">
                    {[testimonial.role, testimonial.company].filter(Boolean).join(", ")}
                  </span>
                </figcaption>
              </figure>
              {testimonial.video_url && (
                <div className="mx-auto w-full max-w-[280px]">
                  <TestimonialVideoPlayer
                    src={testimonial.video_url}
                    ariaLabel={`Video testimonial from ${testimonial.name}`}
                    name={testimonial.name}
                    company={testimonial.company ?? ""}
                  />
                </div>
              )}
            </div>
          </section>
        )}

        {/* More */}
        {more.length > 0 && (
          <section className="mt-20 border-t border-black/[0.06] pt-14 lg:mt-28">
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 className="font-montserrat text-[24px] font-semibold text-[#3b3b45] lg:text-[28px]">
                More {LABELS[kind].many}
              </h2>
              <Link
                href={kind === "research" ? "/portfolio#research" : "/portfolio"}
                className="shrink-0 font-poppins text-[15px] font-medium text-[#5530FA] hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {more.map((other) => (
                <MoreCard key={other.id} item={other} kind={kind} />
              ))}
            </div>
          </section>
        )}
      </main>

      <FinalCTA />
      <Footer />
    </div>
  );
}
