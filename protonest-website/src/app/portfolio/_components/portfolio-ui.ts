import type { PortfolioItem } from "@/lib/cms-portfolio";

// Shared by the portfolio list and case-study pages

/** Same side space as the navbar on the rest of the site */
export const PAGE_EDGE = "px-4 sm:px-8 md:px-16 lg:px-[60px] xl:px-[133px] 2xl:px-[180px]";

export const itemHref = (slug: string) => `/resources/portfolio/${slug}`;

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

/** A short description: the CMS summary, or the first paragraph of the approved text */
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

/** The first sentence of the summary, for the one-line summary on the portfolio list */
export const oneSentence = (item: PortfolioItem): string => {
  const text = itemExcerpt(item, 400);
  const match = text.match(/^.+?[.!?](?=\s|$)/);
  return (match ? match[0] : text).trim();
};

/**
 * Removes one section of an article: its heading (an h2–h4, or a paragraph that is only a short
 * bold line) whose text matches `heading`, and everything after it up to the next heading.
 */
export const removeSection = (html: string, heading: RegExp): string => {
  const headingPattern =
    /<h([2-4])\b[^>]*>([\s\S]*?)<\/h\1>|<p\b[^>]*>\s*<(?:strong|b)\b[^>]*>([^<]{2,60})<\/(?:strong|b)>\s*<\/p>/gi;
  const matches = [...html.matchAll(headingPattern)];
  const index = matches.findIndex((m) => heading.test(textOf(`<p>${m[2] ?? m[3]}</p>`).replace(/:$/, "")));
  if (index === -1) return html;
  const start = matches[index].index ?? 0;
  const next = matches[index + 1];
  // Up to the next heading, or to the end of the article (keeping a closing wrapper </div>)
  const end = next?.index ?? html.search(/<\/div>\s*$/);
  return html.slice(0, start) + html.slice(end === -1 ? html.length : end);
};
