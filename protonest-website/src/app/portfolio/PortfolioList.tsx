"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { BLOG_EDGE_PADDING, BLOG_EDGE_WIDTH } from "@/lib/blog-layout";
import { skipImageOptimization } from "@/lib/cms-blogs";
import { INDUSTRIES, REGIONS, type PortfolioItem } from "@/lib/cms-portfolio";
import { STYLE } from "@/lib/site-styles";
import { ArrowUpRight } from "lucide-react";
import FinalCTA from "../components/final-cta";
import Footer from "../components/footer";
import Navbar from "../components/navbar";
import ResourceHeader from "../components/resource-header";
import TestimonialSection from "../components/testimonials";
import CountryFlag from "./_components/CountryFlag";
import PortfolioJsonLd from "./_components/PortfolioJsonLd";
import { itemHref, logoHeightClass, oneSentence, WORDMARK_LOGO } from "./_components/portfolio-ui";

type Props = {
  projects: PortfolioItem[];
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
        className={`h-10 cursor-pointer appearance-none rounded-full border py-0 pl-4 pr-9 font-poppins text-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#5530FA]/40 ${
          value
            ? "border-[#5530FA] bg-white text-[#5530FA] shadow-[5px_5px_20px_0px_rgba(0,0,0,0.06)]"
            : "border-[#E7E3F0] bg-white text-[#6C6C6C] shadow-[5px_5px_20px_0px_rgba(0,0,0,0.06)] hover:border-[#5530FA]/40"
        }`}
      >
        <option value="" className="bg-white text-[#333333]">{label}</option>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue} className="bg-white text-[#333333]">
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
        style={{ color: value ? "#5530FA" : "#6C6C6C" }}
      >
        <path d="M2.5 4.5 6 8l3.5-3.5" />
      </svg>
    </label>
  );
}

// One project: picture on the left; on the right the industry, title, client logo (or name) with
// the country flag and name, a one-sentence description, and "View case study" at the bottom.
// Text styles are the Access Control page's (see lib/site-styles). Stacked on phones.
function ProjectRow({ item, index }: { item: PortfolioItem; index: number }) {
  const src = item.cover_image || item.cover_card;
  const href = itemHref(item.slug);
  const industry = item.industry ? INDUSTRIES[item.industry] : undefined;

  return (
    <article className="group grid grid-cols-1 gap-6 py-10 md:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] md:items-stretch md:gap-10 lg:gap-14">
      <Link
        href={href}
        aria-label={item.title}
        className="relative block aspect-[16/9] w-full self-center overflow-hidden rounded-xl bg-[#f1f0f6]"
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

      <div className="flex flex-col">
        {industry && <p className="font-poppins text-[14px] font-medium uppercase tracking-wide text-[#999999] lg:text-[15px]">{industry}</p>}

        <h2 className={`mt-2 ${STYLE.cardTitle}`}>
          <Link href={href} className="transition-colors hover:text-[#5530FA]">
            {item.title}
          </Link>
        </h2>

        {(item.client_logo || item.client || item.country) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-poppins text-[15px] text-[#6C6C6C] lg:text-[16px]">
            {(item.client_logo || item.client) && (
              <span className="inline-flex items-center gap-2.5">
                {item.client_logo && (
                  <Image
                    src={item.client_logo}
                    alt=""
                    width={160}
                    height={28}
                    unoptimized={skipImageOptimization(item.client_logo)}
                    className={`${logoHeightClass(item.client_logo, "list")} w-auto max-w-[160px] shrink-0 object-contain`}
                  />
                )}
                {/* The name is left out next to a logo that already spells it (a wordmark) */}
                {!(item.client_logo && WORDMARK_LOGO.test(item.client_logo)) && (
                  <span className="font-medium text-[#333333]">{item.client}</span>
                )}
              </span>
            )}
            {(item.client_logo || item.client) && item.country && (
              <span aria-hidden="true" className="h-6 w-px bg-[#D9D9D9]" />
            )}
            {item.country && <CountryFlag code={item.country_code} country={item.country} />}
          </div>
        )}

        {oneSentence(item) && <p className={`mt-5 ${STYLE.intro}`}>{oneSentence(item)}</p>}

        <div className="mt-8 md:mt-auto md:pt-8">
          <Link href={href} className={STYLE.link}>
            <span>View case study</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.8}
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

// ---------- Page ----------

export default function PortfolioList({ projects }: Props) {
  const [industry, setIndustry] = useState("");
  const [region, setRegion] = useState("");

  // Filters live in the address (/resources/portfolio?industry=access-control) so a view can be shared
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
    window.history.replaceState(null, "", `/resources/portfolio${query ? `?${query}` : ""}`);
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
          <ResourceHeader gradient="Portfolio" intro="Explore projects delivered by Protonest." />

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
                  className="font-poppins text-[14px] font-medium text-[#5530FA] hover:underline"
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
                <p className={STYLE.intro}>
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

        </div>
      </main>

      {/* Same "What Our Clients Say" section as the home page */}
      <TestimonialSection />

      <FinalCTA />
      <Footer />
    </div>
  );
}
