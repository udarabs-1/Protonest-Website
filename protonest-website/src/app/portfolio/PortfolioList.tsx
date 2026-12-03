"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { skipImageOptimization } from "@/lib/cms-blogs";
import {
  INDUSTRIES,
  REGIONS,
  type PortfolioItem,
  type PortfolioTestimonial,
} from "@/lib/cms-portfolio";
import ClientMarquee from "../components/client-marquee";
import FinalCTA from "../components/final-cta";
import Footer from "../components/footer";
import Navbar from "../components/navbar";
import SectionHeader from "../components/section-header";
import TestimonialVideoPlayer from "../components/testimonial-video-player";
import PortfolioJsonLd from "./_components/PortfolioJsonLd";
import { itemExcerpt, itemHref, PAGE_EDGE } from "./_components/portfolio-ui";

type Kind = "projects" | "research";

type Props = {
  projects: PortfolioItem[];
  research: PortfolioItem[];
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
        className={`h-[49px] cursor-pointer appearance-none rounded-full border py-0 pl-6 pr-11 font-poppins text-[16px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#5530FA]/40 ${
          value
            ? "w-auto border-black bg-black text-white"
            : "w-[145px] border-transparent bg-[#f2f2f2] text-black hover:bg-[#e9e9e9]"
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
        className="pointer-events-none absolute right-4 h-3.5 w-3.5 text-current opacity-60"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path d="M2.5 4.5 6 8l3.5-3.5" />
      </svg>
    </label>
  );
}

// One project, like rootcode.ai/portfolio (sizes measured there): the picture at its own 16:9 shape
// so nothing in it is cut off, then
// client logo, title, text and "Read More". Picture and text sit side by side from 1280px.
function ProjectRow({ item, kind, index }: { item: PortfolioItem; kind: Kind; index: number }) {
  const src = item.cover_image || item.cover_card;
  const href = itemHref(kind, item.slug);

  return (
    <article className="group grid grid-cols-1 gap-x-6 xl:grid-cols-2 xl:items-center">
      <Link
        href={href}
        aria-label={item.title}
        className="relative block aspect-[16/9] w-full overflow-hidden rounded-[30px] bg-[#f1f0f6]"
      >
        {src && (
          <Image
            src={src}
            alt={item.title}
            fill
            sizes="(min-width: 1280px) 50vw, 100vw"
            priority={index === 0}
            placeholder={item.cover_blur ? "blur" : "empty"}
            blurDataURL={item.cover_blur}
            unoptimized={skipImageOptimization(src)}
            className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        )}
      </Link>

      <div className="mt-10 xl:mt-0">
        {item.client_logo ? (
          <Image
            src={item.client_logo}
            alt={item.client || ""}
            width={200}
            height={35}
            unoptimized={skipImageOptimization(item.client_logo)}
            className="h-[35px] w-auto object-contain xl:h-[50px]"
          />
        ) : item.client ? (
          <p className="font-poppins text-[14px] font-medium uppercase leading-[35px] tracking-[0.08em] text-[#57534e] xl:leading-[50px]">
            {item.client}
          </p>
        ) : null}

        <h2 className="mt-10 font-poppins text-[24px] font-semibold leading-[28px] text-black">
          <Link href={href}>{item.title}</Link>
        </h2>

        {itemExcerpt(item) && (
          <p className="mt-5 font-poppins text-[16px] font-medium leading-[21px] text-[#57534e]">
            {itemExcerpt(item)}
          </p>
        )}

        <Link
          href={href}
          className="mt-10 inline-flex items-center gap-3 font-poppins text-[14px] font-medium leading-[21px] text-black"
        >
          Read More
          <svg
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 10h12M11 5l5 5-5 5" />
          </svg>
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

function TestimonialCard({ testimonial, projectHref }: { testimonial: PortfolioTestimonial; projectHref?: string }) {
  return (
    <figure className="flex h-full flex-col rounded-[22px] border border-black/[0.06] bg-white p-6 shadow-[0_10px_30px_rgba(20,17,35,0.05)] lg:p-7">
      <svg aria-hidden="true" className="h-7 w-7 text-[#5530FA]/25" viewBox="0 0 24 24" fill="currentColor">
        <path d="M9.6 6C6.5 7.3 4.5 10 4.5 13.4V18h6v-6h-3c0-2 1.2-3.6 3.1-4.4L9.6 6Zm9 0c-3.1 1.3-5.1 4-5.1 7.4V18h6v-6h-3c0-2 1.2-3.6 3.1-4.4L18.6 6Z" />
      </svg>
      <blockquote className="mt-4 flex-1 font-poppins text-[15px] leading-[1.75] text-[#55555f]">
        {testimonial.quote}
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-black/[0.06] pt-5">
        {testimonial.photo ? (
          <Image
            src={testimonial.photo}
            alt=""
            width={44}
            height={44}
            unoptimized={skipImageOptimization(testimonial.photo)}
            className="h-11 w-11 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5530FA] to-[#F51DA5] font-montserrat text-[14px] font-semibold text-white">
            {initials(testimonial.name)}
          </span>
        )}
        <div className="min-w-0">
          <p className="font-montserrat text-[15px] font-semibold text-[#3b3b45]">{testimonial.name}</p>
          <p className="truncate font-poppins text-[13px] text-[#8a8a95]">
            {[testimonial.role, testimonial.company].filter(Boolean).join(", ")}
          </p>
        </div>
        {projectHref && (
          <Link
            href={projectHref}
            className="ml-auto shrink-0 font-poppins text-[13px] font-medium text-[#5530FA] hover:underline"
          >
            See project
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

// ---------- Page ----------

export default function PortfolioList({ projects, research, testimonials }: Props) {
  const [kind, setKind] = useState<Kind>("projects");
  const [industry, setIndustry] = useState("");
  const [region, setRegion] = useState("");

  // Filters live in the address (/portfolio?industry=access-control#projects) so a view can be shared
  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search);
      setIndustry(params.get("industry") ?? "");
      setRegion(params.get("region") ?? "");
      setKind(window.location.hash === "#research" && research.length ? "research" : "projects");
    };
    read();
    window.addEventListener("popstate", read);
    window.addEventListener("hashchange", read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("hashchange", read);
    };
  }, [research.length]);

  const updateUrl = (next: { industry?: string; region?: string; kind?: Kind }) => {
    const params = new URLSearchParams();
    const nextIndustry = next.industry ?? industry;
    const nextRegion = next.region ?? region;
    if (nextIndustry) params.set("industry", nextIndustry);
    if (nextRegion) params.set("region", nextRegion);
    const query = params.toString();
    const hash = (next.kind ?? kind) === "research" ? "#research" : "";
    window.history.replaceState(null, "", `/portfolio${query ? `?${query}` : ""}${hash}`);
  };

  const items = kind === "research" ? research : projects;

  // Only offer filter options that have at least one item
  const industryOptions = useMemo(
    () =>
      Object.entries(INDUSTRIES).filter(([value]) => items.some((item) => item.industry === value)),
    [items],
  );
  const regionOptions = useMemo(
    () => Object.entries(REGIONS).filter(([value]) => items.some((item) => item.region === value)),
    [items],
  );

  const visible = items.filter(
    (item) => (!industry || item.industry === industry) && (!region || item.region === region),
  );


  const projectHrefById = new Map(projects.map((item) => [item.id, itemHref("projects", item.slug)]));
  const videoTestimonial = testimonials.find((t) => t.video_url);
  const quoteTestimonials = testimonials.filter((t) => t !== videoTestimonial).slice(0, videoTestimonial ? 4 : 6);

  const clearFilters = () => {
    setIndustry("");
    setRegion("");
    updateUrl({ industry: "", region: "" });
  };

  return (
    <div className="overflow-x-hidden bg-white">
      <PortfolioJsonLd />
      <Navbar />

      {/* Filters and projects in a white rounded card on grey, like rootcode.ai/portfolio:
          112px side margin and 40px padding on laptops and bigger */}
      <div className="bg-[#f4f4f5] px-3 pb-10 pt-4 md:px-8 lg:px-[112px] lg:pb-16 lg:pt-6">
        <div className="rounded-[30px] bg-white px-4 py-6 md:rounded-[40px] lg:p-10">
          {/* Heading for search engines and screen readers; the design shows no heading */}
          <header className="sr-only">
            <h1>Portfolio</h1>
            <p>Explore the portfolio of projects delivered by Protonest.</p>
          </header>

          {/* Filters */}
          <div className="pb-8">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <span className="font-poppins text-[16px] leading-6 text-black">Filters:</span>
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
              {research.length > 0 && (
                <div className="inline-flex rounded-full bg-[#f2f2f2] p-1 sm:ml-auto">
                  {(["projects", "research"] as Kind[]).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setKind(option);
                        setIndustry("");
                        setRegion("");
                        updateUrl({ kind: option, industry: "", region: "" });
                      }}
                      className={`h-9 rounded-full px-5 font-poppins text-[14px] font-medium capitalize transition-colors ${
                        kind === option ? "bg-white text-[#3b3b45] shadow-sm" : "text-[#8a8a95] hover:text-[#3b3b45]"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Projects */}
          <main>
            {visible.length > 0 ? (
              <div className="flex flex-col gap-y-12 xl:gap-y-24">
                {visible.map((item, index) => (
                  <ProjectRow key={item.id} item={item} kind={kind} index={index} />
                ))}
              </div>
            ) : (
              <div className="rounded-[24px] bg-[#f8f7fc] px-6 py-20 text-center">
                <p className="font-montserrat text-[20px] font-medium text-[#3b3b45]">
                  {items.length ? "No projects match these filters." : `No ${kind} to show yet.`}
                </p>
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 font-poppins text-[15px] font-medium text-[#5530FA] hover:underline"
                  >
                    Show all projects
                  </button>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Clients */}
      <section className={`${PAGE_EDGE} border-t border-black/[0.06] py-16 lg:py-20`}>
        <SectionHeader prefix="Trusted by Pioneers in" highlight="Innovation" />
        <ClientMarquee />
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className={`${PAGE_EDGE} bg-[#faf9fd] py-16 lg:py-24`}>
          <SectionHeader prefix="What our" highlight="clients say" />
          <div
            className={`grid grid-cols-1 gap-6 ${
              videoTestimonial ? "lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] xl:gap-8" : ""
            }`}
          >
            {videoTestimonial?.video_url && (
              <div className="mx-auto w-full max-w-[340px] lg:mx-0">
                <TestimonialVideoPlayer
                  src={videoTestimonial.video_url}
                  ariaLabel={`Video testimonial from ${videoTestimonial.name}`}
                  name={videoTestimonial.name}
                  company={videoTestimonial.company ?? ""}
                />
              </div>
            )}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {quoteTestimonials.map((testimonial) => (
                <TestimonialCard
                  key={testimonial.id}
                  testimonial={testimonial}
                  projectHref={testimonial.project_id ? projectHrefById.get(testimonial.project_id) : undefined}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <FinalCTA />
      <Footer />
    </div>
  );
}
