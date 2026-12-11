import Link from "next/link";

type LogoMarkProps = {
  className?: string;
  title?: string;
};

/**
 * BinnaKit brand mark: a document sheet with a folded corner and a bold
 * check inside, on an emerald squircle. The check reads "done in one click",
 * the sheet reads "office documents" – no text needed, scales down to a favicon.
 */
export function LogoMark({ className = "h-9 w-9", title }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient
          id="bk-logo-tile"
          x1="4"
          y1="2"
          x2="60"
          y2="62"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#34d399" />
          <stop offset="0.55" stopColor="#10b981" />
          <stop offset="1" stopColor="#047857" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#bk-logo-tile)" />
      <rect
        x="0.9"
        y="0.9"
        width="62.2"
        height="62.2"
        rx="15.1"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="1.8"
      />
      <path
        d="M22 12h15l12 12v22a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6Z"
        fill="#ffffff"
      />
      <path d="M37 12l12 12h-7a5 5 0 0 1-5-5v-7Z" fill="#a7f3d0" />
      <path
        d="M23.5 33.5l5.5 5.5 11.5-11.5"
        fill="none"
        stroke="#047857"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type LogoProps = {
  href?: string;
  className?: string;
  showTagline?: boolean;
  markClassName?: string;
};

/** Full lockup (mark + wordmark) used in the header and footer. */
export function Logo({
  href = "/",
  className = "",
  showTagline = false,
  markClassName = "h-10 w-10",
}: LogoProps) {
  return (
    <Link
      href={href}
      className={`focus-ring group flex items-center gap-2.5 rounded-lg ${className}`}
      aria-label="BinnaKit – về trang chủ"
    >
      <LogoMark
        className={`${markClassName} shrink-0 drop-shadow-sm transition-transform duration-200 group-hover:-rotate-3`}
      />
      <span className="flex flex-col leading-none">
        <span className="text-[1.15rem] font-extrabold tracking-tight text-slate-900">
          Binna<span className="text-emerald-600">Kit</span>
        </span>
        {showTagline ? (
          <span className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Trạm tiện ích văn phòng
          </span>
        ) : null}
      </span>
    </Link>
  );
}
