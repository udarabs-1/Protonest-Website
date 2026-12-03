import type { PortfolioItem } from "@/lib/cms-portfolio";

// Shared by the portfolio list and project pages

/** Same side space as the navbar on the rest of the site */
export const PAGE_EDGE = "px-4 sm:px-8 md:px-16 lg:px-[60px] xl:px-[133px] 2xl:px-[180px]";

export const itemHref = (kind: string, slug: string) =>
  `/portfolio/${kind === "research" ? "research" : "project"}/${slug}`;

const textOf = (html: string) =>
  html
    .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();

/** A short description for cards: the CMS summary, or the start of the approved text */
export const itemExcerpt = (item: PortfolioItem, max = 220): string => {
  // Summaries made by the import start with the "Project category: …" line; skip those
  const summary = item.excerpt && !/^\**\s*project (category|type)/i.test(item.excerpt) ? item.excerpt : "";
  // Otherwise the first real paragraph of the text (not a list of services)
  const firstParagraph = [...item.content.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((match) => textOf(match[1]))
    .find((paragraph) => paragraph.length >= 40);
  const text = summary || firstParagraph || textOf(item.content);
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
};
