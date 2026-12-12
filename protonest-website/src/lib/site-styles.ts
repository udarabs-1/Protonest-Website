// Shared text styles for the Portfolio, Blog and News pages, taken from the Access Control page
// (src/app/industries/access-control/page.tsx), so all three match the rest of the site.

export const STYLE = {
  /** Page title, e.g. "Blog Articles": Montserrat medium, grey with a gradient part (Access Control / Careers heroes) */
  pageTitle:
    'font-montserrat text-[30px] font-medium leading-tight text-[#6C6C6C] sm:text-[34px] lg:text-[38px] xl:text-[45px]',
  /** The coloured part of a title */
  gradientText: 'bg-gradient-to-r from-[#5530FA] via-[#F51DA5] to-[#6C9AE1] bg-clip-text text-transparent',
  /** Intro line under a page title, and body text */
  intro: 'font-poppins text-[15px] font-normal leading-relaxed text-[#6C6C6C] lg:text-[17px]',
  /** Article / case-study title */
  articleTitle:
    'font-montserrat text-[30px] font-medium leading-tight text-[#333333] sm:text-[34px] lg:text-[38px] xl:text-[45px]',
  /** Card and row titles (Access Control "Related project" card) */
  cardTitle: 'font-montserrat text-[21px] font-medium leading-snug text-[#333333] sm:text-[25px]',
  /** Small uppercase label, e.g. the industry above a project title */
  label: 'font-poppins text-[13px] font-medium uppercase tracking-wide text-[#999999]',
  /** Short descriptions on cards */
  small: 'font-poppins text-[14px] font-normal leading-relaxed text-[#6C6C6C]',
  /** Text links such as "View case study" (Access Control "View project") */
  link: 'group inline-flex items-center gap-2 font-poppins text-[14px] font-medium text-[#5530FA]',
  /** "← All posts" / "← Back to portfolio" / "← All news" (the Blog article back link) */
  backLink:
    'inline-flex h-[22px] items-center gap-1 text-[0.95rem] leading-[22px] text-black/60 transition-colors hover:text-[#0a0a0a]',
  /** Article details such as the publication date */
  details: 'font-poppins text-[14px] leading-[22px] text-[#999999]',
} as const;
