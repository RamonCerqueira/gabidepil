export function LotusIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 6C37 15 40 23 40 30C40 36 36.4 40 32 40C27.6 40 24 36 24 30C24 23 27 15 32 6Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M17 17C24 21 28 29 29 37C22 38 15 35 12 29C9 24 11 19 17 17Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M47 17C40 21 36 29 35 37C42 38 49 35 52 29C55 24 53 19 47 17Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M8 31C14 31 20 34 25 39C18 41 11 40 6 36C5 34.5 5.5 31 8 31Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M56 31C50 31 44 34 39 39C46 41 53 40 58 36C59 34.5 58.5 31 56 31Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLogo({
  studioName = "Gabi Depil",
  tagline = "Especialista em Depilação",
  compact = false,
}: {
  studioName?: string;
  tagline?: string;
  compact?: boolean;
}) {
  return (
    <div className={`inline-flex items-center ${compact ? "gap-2.5" : "flex-col gap-1"}`}>
      <LotusIcon className={`${compact ? "w-7 h-6" : "w-11 h-8"} text-gold`} />
      <div className={compact ? "text-left leading-none" : "text-center leading-tight"}>
        <span
          className={`font-display block font-semibold tracking-[0.14em] uppercase text-gold-dark ${
            compact ? "text-lg" : "text-3xl sm:text-4xl"
          }`}
        >
          {studioName}
        </span>
        <span
          className={`block uppercase tracking-[0.26em] text-espresso-soft ${
            compact ? "text-[9px] mt-0.5" : "text-[11px] mt-1"
          }`}
        >
          {tagline}
        </span>
      </div>
    </div>
  );
}

export function MonogramBadge({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-full rose-gold-gradient flex items-center justify-center shadow-md border border-white/60`}
    >
      <span className="font-display italic text-white text-2xl font-medium tracking-tight">
        gd
      </span>
    </div>
  );
}
