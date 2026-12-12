export function BrandLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="snapvault-logo-bg"
          x1="8"
          y1="6"
          x2="56"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient
          id="snapvault-logo-shine"
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#snapvault-logo-bg)" />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke="url(#snapvault-logo-shine)"
        strokeWidth="1.5"
      />
      <path
        d="M19 23V19.5C19 18.12 20.12 17 21.5 17H26M38 17H42.5C43.88 17 45 18.12 45 19.5V23"
        stroke="#D1FAE5"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M32 19V37M32 37L24.5 29.5M32 37L39.5 29.5"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 41V44.5C19 45.88 20.12 47 21.5 47H42.5C43.88 47 45 45.88 45 44.5V41"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
