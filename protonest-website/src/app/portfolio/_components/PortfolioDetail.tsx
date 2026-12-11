import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { articleFont } from "@/app/blog/[slug]/fonts";
import "@/app/blog/[slug]/article.css";
import FinalCTA from "@/app/components/final-cta";
import Footer from "@/app/components/footer";
import Navbar from "@/app/components/navbar";
import TestimonialVideoPlayer from "@/app/components/testimonial-video-player";
import { enhanceArticleHtml } from "@/lib/article-html";
import { BLOG_EDGE_PADDING } from "@/lib/blog-layout";
import { CMS_URL, skipImageOptimization } from "@/lib/cms-blogs";
import { getPortfolio, getPortfolioItem, getTestimonials, INDUSTRIES } from "@/lib/cms-portfolio";
import { itemExcerpt, itemHref } from "./portfolio-ui";

// The case-study page: /portfolio/project/[slug]
// Order: back link, title, facts row (Client, Location, Industry, Duration), large image, body.
// The body uses the Blog article styles so both read the same.

const fetchInit = { next: { revalidate: 60 } };

// Flags we have in /public/flags
const FLAGS = new Set(["gb", "us", "it", "fr", "de", "nl", "lk"]);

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
    <dt className="text-[0.85rem] font-semibold text-[#787774]">{label}</dt>
    <dd className="mt-2 flex min-h-8 items-center gap-2.5 text-[1.15rem] font-semibold text-[#191919]">{children}</dd>
  </div>
);

export default async function PortfolioDetail({ slug }: { slug: string }) {
  const item = await getPortfolioItem("project", slug, fetchInit);
  if (!item) notFound();
  // Old links had commas in the slug; send them to the clean address
  if (item.slug !== decodeURIComponent(slug)) permanentRedirect(itemHref(item.slug));

  const testimonial = (await getTestimonials({ projectId: item.id }, fetchInit))[0];
  const industry = item.industry ? INDUSTRIES[item.industry] : undefined;
  // A summary written in the CMS opens the body as "Project overview"
  const summary = item.excerpt && !/^\**\s*project (category|type)/i.test(item.excerpt) ? item.excerpt : undefined;
  const html = enhanceArticleHtml(item.content, CMS_URL);

  const facts = [
    (item.client_logo || item.client) && (
      <Fact key="client" label="Client">
        {item.client_logo ? (
          <Image
            src={item.client_logo}
            alt={item.client || ""}
            width={140}
            height={28}
            unoptimized={skipImageOptimization(item.client_logo)}
            className="h-7 w-auto object-contain object-left"
          />
        ) : (
          item.client
        )}
      </Fact>
    ),
    item.country && (
      <Fact key="location" label="Location">
        {item.country_code && FLAGS.has(item.country_code) && (
          <Image
            src={`/flags/${item.country_code}.svg`}
            alt=""
            width={28}
            height={18}
            unoptimized
            className="h-[18px] w-auto rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
          />
        )}
        {item.country}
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
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 text-[0.95rem] font-semibold text-[#5530FA] hover:text-[#3f1fd6]"
          >
            <span aria-hidden="true">←</span> Back to portfolio
          </Link>

          <h1 className="mt-6 text-[2rem] font-bold leading-[1.15] tracking-[-0.02em] text-[#191919] sm:text-[2.75rem]">
            {item.title}
          </h1>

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
                <h2 className="text-[1.75rem] font-bold leading-tight text-[#191919]">Project overview</h2>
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

            {testimonial && (
              <section className="mt-14 rounded-2xl border border-[#e5e5e5] p-6 sm:p-8">
                <div
                  className={`grid grid-cols-1 items-center gap-8 ${
                    testimonial.video_url ? "md:grid-cols-[minmax(0,1fr)_220px]" : ""
                  }`}
                >
                  <figure>
                    <blockquote className="text-[1.1rem] leading-relaxed text-[#37352f]">“{testimonial.quote}”</blockquote>
                    <figcaption className="mt-5">
                      <span className="block font-semibold text-[#191919]">{testimonial.name}</span>
                      <span className="text-[0.9rem] text-[#787774]">
                        {[testimonial.role, testimonial.company].filter(Boolean).join(", ")}
                      </span>
                    </figcaption>
                  </figure>
                  {testimonial.video_url && (
                    <div className="mx-auto w-full max-w-[220px]">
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
          </div>
        </div>
      </main>

      <FinalCTA />
      <Footer />
    </div>
  );
}
