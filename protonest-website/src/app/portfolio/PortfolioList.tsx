"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { BLOG_EDGE_PADDING, BLOG_EDGE_WIDTH } from "@/lib/blog-layout";
import { skipImageOptimization } from "@/lib/cms-blogs";
import { INDUSTRIES, REGIONS, type PortfolioItem, type PortfolioTestimonial } from "@/lib/cms-portfolio";
import FinalCTA from "../components/final-cta";
import Footer from "../components/footer";
import Navbar from "../components/navbar";
import PortfolioJsonLd from "./_components/PortfolioJsonLd";
import { itemHref, oneSentence } from "./_components/portfolio-ui";

type Props = {
  projects: PortfolioItem[];
  testimonials: PortfolioTestimonial[];
};

// ---------- Small pieces ----------

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-10 cursor-pointer appearance-none rounded-full border py-0 pl-4 pr-9 text-[0.9rem] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#5530FA]/40 ${
          value
            ? "border-[#191919] bg-[#191919] text-white"
            : "border-[#e3e2e0] bg-[#f7f7f5] text-[#37352f] hover:bg-[#efefed]"
        }`}
      >
        <option value="">{label}</option>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 h-3 w-3 opacity-60"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        style={{ color: value ? "#fff" : "#37352f" }}
      >
        <path d="M2.5 4.5 6 8l3.5-3.5" />
      </svg>
    </label>
  );
}

// One project: picture on the left; client, title, industry | country, one-sentence summary
// and "View case study" on the right. Stacked on phones.
function ProjectRow({ item, index }: { item: PortfolioItem; index: number }) {
  const src = item.cover_image || item.cover_card;
  const href = itemHref(item.slug);
  const industry = item.industry ? INDUSTRIES[item.industry] : undefined;

  return (
    <article className="group grid grid-cols-1 items-center gap-6 py-10 md:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] md:gap-10 lg:gap-14">
      <Link
        href={href}
        aria-label={item.title}
        className="relative block aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#f1f0f6]"
      >
        {src && (
          <Image
            src={src}
            alt={item.title}
            fill
            sizes="(min-width: 768px) 45vw, 100vw"
            priority={index === 0}
            placeholder={item.cover_blur ? "blur" : "empty"}
            blurDataURL={item.cover_blur}
            unoptimized={skipImageOptimization(src)}
            className="object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        )}
      </Link>

      <div>
        {item.client_logo ? (
          <Image
            src={item.client_logo}
            alt={item.client || ""}
            width={160}
            height={32}
            unoptimized={skipImageOptimization(item.client_logo)}
            className="h-7 w-auto object-contain object-left"
          />
        ) : item.client ? (
          <p className="text-[0.95rem] font-semibold leading-7 text-[#55534e]">{item.client}</p>
        ) : null}

        <h2 className="mt-3 text-[1.5rem] font-bold leading-tight tracking-[-0.01em] text-[#191919] sm:text-[1.75rem]">
          <Link href={href} className="hover:underline hover:decoration-1 hover:underline-offset-4">
            {item.title}
          </Link>
        </h2>

        {(industry || item.country) && (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 text-[0.95rem] text-[#787774]">
            {industry && <span>{industry}</span>}
            {industry && item.country && <span aria-hidden="true" className="h-4 w-px bg-[#d9d8d5]" />}
            {item.country && <span>{item.country}</span>}
          </p>
        )}

        {oneSentence(item) && (
          <p className="mt-4 text-base leading-relaxed text-[#37352f] sm:text-[1.05rem]">{oneSentence(item)}</p>
        )}

        <Link
          href={href}
          className="mt-5 inline-flex items-center gap-2 text-[1rem] font-semibold text-[#5530FA] hover:text-[#3f1fd6]"
        >
          View case study
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </article>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

function TestimonialCard({ testimonial }: { testimonial: PortfolioTestimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-xl border border-[#e5e5e5] bg-white p-6">
      <blockquote className="flex-1 text-[0.98rem] leading-relaxed text-[#37352f]">“{testimonial.quote}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        {testimonial.photo ? (
          <Image
            src={testimonial.photo}
            alt=""
            width={40}
            height={40}
            unoptimized={skipImageOptimization(testimonial.photo)}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f1f0f6] text-[0.85rem] font-semibold text-[#5530FA]">
            {initials(testimonial.name)}
          </span>
        )}
        <div className="min-w-0">
          <p className="text-[0.95rem] font-semibold text-[#191919]">{testimonial.name}</p>
          <p className="truncate text-[0.85rem] text-[#787774]">
            {[testimonial.role, testimonial.company].filter(Boolean).join(", ")}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

// ---------- Page ----------

export default function PortfolioList({ projects, testimonials }: Props) {
  const [industry, setIndustry] = useState("");
  const [region, setRegion] = useState("");

  // Filters live in the address (/portfolio?industry=access-control) so a view can be shared
  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search);
      setIndustry(params.get("industry") ?? "");
      setRegion(params.get("region") ?? "");
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  const updateUrl = (next: { industry?: string; region?: string }) => {
    const params = new URLSearchParams();
    const nextIndustry = next.industry ?? industry;
    const nextRegion = next.region ?? region;
    if (nextIndustry) params.set("industry", nextIndustry);
    if (nextRegion) params.set("region", nextRegion);
    const query = params.toString();
    window.history.replaceState(null, "", `/portfolio${query ? `?${query}` : ""}`);
  };

  // Only offer filter options that have at least one project
  const industryOptions = useMemo(
    () => Object.entries(INDUSTRIES).filter(([value]) => projects.some((item) => item.industry === value)),
    [projects],
  );
  const regionOptions = useMemo(
    () => Object.entries(REGIONS).filter(([value]) => projects.some((item) => item.region === value)),
    [projects],
  );

  const visible = projects.filter(
    (item) => (!industry || item.industry === industry) && (!region || item.region === region),
  );

  const clearFilters = () => {
    setIndustry("");
    setRegion("");
    updateUrl({ industry: "", region: "" });
  };

  return (
    <div className="overflow-x-hidden bg-white">
      <PortfolioJsonLd />
      <Navbar />

      {/* Same white page and spacing as the Protonest Blog */}
      <main className={`w-full ${BLOG_EDGE_PADDING} pb-20 pt-12 font-montserrat lg:pt-16`}>
        <div className={BLOG_EDGE_WIDTH}>
          <header className="max-w-[760px]">
            <h1 className="text-[2.25rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#191919] sm:text-[2.75rem]">
              Portfolio
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-[#55534e] sm:text-xl">
              Explore projects delivered by Protonest.
            </p>
          </header>

          {(industryOptions.length > 0 || regionOptions.length > 0) && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {industryOptions.length > 0 && (
                <FilterSelect
                  label="Industry"
                  value={industry}
                  options={industryOptions}
                  onChange={(value) => {
                    setIndustry(value);
                    updateUrl({ industry: value });
                  }}
                />
              )}
              {regionOptions.length > 0 && (
                <FilterSelect
                  label="Region"
                  value={region}
                  options={regionOptions}
                  onChange={(value) => {
                    setRegion(value);
                    updateUrl({ region: value });
                  }}
                />
              )}
              {(industry || region) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[0.9rem] font-medium text-[#5530FA] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          <div className="mt-8 border-t border-[#e5e5e5]">
            {visible.length > 0 ? (
              <div className="divide-y divide-[#e5e5e5]">
                {visible.map((item, index) => (
                  <ProjectRow key={item.id} item={item} index={index} />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center">
                <p className="text-lg font-medium text-[#191919]">
                  {projects.length ? "No projects match these filters." : "No projects to show yet."}
                </p>
                {projects.length > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-[0.95rem] font-medium text-[#5530FA] hover:underline"
                  >
                    Show all projects
                  </button>
                )}
              </div>
            )}
          </div>

          {testimonials.length > 0 && (
            <section className="mt-16 border-t border-[#e5e5e5] pt-12">
              <h2 className="text-[1.75rem] font-bold tracking-[-0.01em] text-[#191919]">What our clients say</h2>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {testimonials.slice(0, 6).map((testimonial) => (
                  <TestimonialCard key={testimonial.id} testimonial={testimonial} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <FinalCTA />
      <Footer />
    </div>
  );
}
