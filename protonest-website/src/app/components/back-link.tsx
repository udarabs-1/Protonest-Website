import Link from 'next/link';

import { STYLE } from '@/lib/site-styles';

// "← All posts", "← All news", "← Back to portfolio": the Blog article back link, shared
export default function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={STYLE.backLink}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
      {label}
    </Link>
  );
}
