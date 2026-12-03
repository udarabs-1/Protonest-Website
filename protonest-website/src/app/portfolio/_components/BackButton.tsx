"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();
  return (
    <button
      onClick={() => router.back()}
      className="flex items-center gap-2 text-[#6c6c6c] hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-[#5530FA] hover:to-[#F51DA5] transition-all mb-6 group cursor-pointer"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="group-hover:stroke-[url(#gradient)] lg:w-6 lg:h-6"
      >
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5530FA" />
            <stop offset="100%" stopColor="#F51DA5" />
          </linearGradient>
        </defs>
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
      <span className="font-poppins text-sm lg:text-base font-medium">Back</span>
    </button>
  );
}
