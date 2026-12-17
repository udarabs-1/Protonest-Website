import type { Metadata } from 'next';

// Shared bits for the Blog, Portfolio and News preview pages (opened from the CMS "Preview" button)

export const previewMetadata = (section: string): Metadata => ({
    title: { absolute: `Preview | Protonest ${section}` },
    robots: { index: false, follow: false, nocache: true },
});

/** Shown instead of the page when preview isn't set up or the draft can't be loaded. */
export function PreviewNotice({ problem }: { problem: 'not-set-up' | 'not-loaded' }) {
    const text =
        problem === 'not-set-up'
            ? "Preview isn't set up yet. Add the same PREVIEW_SECRET to the CMS and the website environment variables, then restart or redeploy both."
            : "This draft couldn't be loaded. Check that PREVIEW_SECRET has the same value on the CMS and the website, and that the item still exists.";
    return (
        <main className="flex min-h-[60vh] items-center justify-center px-6">
            <div className="max-w-[560px] text-center">
                <h1 className="font-montserrat text-[28px] font-medium text-[#333333]">Preview</h1>
                <p className="mt-4 font-poppins text-[16px] leading-relaxed text-[#6C6C6C]">{text}</p>
            </div>
        </main>
    );
}

/** Small label at the bottom of a preview, so it isn't mistaken for the live page. */
export function PreviewBadge({ published }: { published: boolean }) {
    return (
        <div className="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#333333] px-5 py-2 font-poppins text-sm font-medium text-white shadow-lg">
            Preview{published ? '' : ' · draft, not published yet'}
        </div>
    );
}
