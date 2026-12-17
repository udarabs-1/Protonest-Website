import { STYLE } from '@/lib/site-styles';

// The title and intro at the top of the Portfolio, Blog and News listings, so all three match
// (Access Control / Careers heading treatment: grey words, then a gradient part).
export default function ResourceHeader({
  plain,
  gradient,
  intro,
}: {
  /** Grey part of the title, e.g. "Blog" (optional) */
  plain?: string;
  /** Gradient part of the title, e.g. "Articles" */
  gradient: string;
  intro: string;
}) {
  return (
    <header className="max-w-[760px]">
      <h1 className={STYLE.pageTitle}>
        {plain && <>{plain} </>}
        <span className={STYLE.gradientText}>{gradient}</span>
      </h1>
      <p className={`mt-4 ${STYLE.intro}`}>{intro}</p>
    </header>
  );
}
