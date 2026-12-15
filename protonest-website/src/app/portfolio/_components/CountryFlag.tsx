import Image from "next/image";

// Every flag is drawn in the same 24x16 box (cropped to fit), so a wide flag like the UK's
// is no bigger than a 3:2 flag like Italy's.
// Flags we have in /public/flags. Pictures rather than emoji: Windows shows flag emoji as two
// letters ("GB"), so a picture is the only way the flag looks the same for every visitor.
const FLAGS = new Set(["gb", "us", "it", "fr", "de", "nl", "lk"]);

/** The country's flag (if we have it) next to its full name */
export default function CountryFlag({ code, country, className = "" }: { code?: string; country: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {code && FLAGS.has(code) && (
        <Image
          src={`/flags/${code}.svg`}
          alt=""
          width={24}
          height={16}
          unoptimized
          className="h-4 w-6 shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
        />
      )}
      {country}
    </span>
  );
}
