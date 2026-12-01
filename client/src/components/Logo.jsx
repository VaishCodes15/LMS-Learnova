import { useId } from "react";

// Learnova logo (Option A "Spark L"): teal tile + white "L" + amber spark.
// <Logo />              -> icon + wordmark
// <Logo iconOnly />     -> icon only
// <Logo onDark />       -> wordmark for dark backgrounds (footer)
// <Logo onDark mono />  -> fully white wordmark (on the teal gradient)
export const LogoIcon = ({ size = 36, className = "" }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Learnova"
    >
      <defs>
        <linearGradient id={`lg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f766e" />
          <stop offset="1" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#lg-${id})`} />
      <path
        d="M21 15v29a4 4 0 0 0 4 4h20"
        fill="none"
        stroke="#fff"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M44 9c1.1 6.4 3.6 8.9 10 10-6.4 1.1-8.9 3.6-10 10-1.1-6.4-3.6-8.9-10-10 6.4-1.1 8.9-3.6 10-10z"
        fill="#fbbf24"
      />
    </svg>
  );
};

const Logo = ({ iconOnly = false, size = 36, onDark = false, mono = false, className = "" }) => {
  if (iconOnly) return <LogoIcon size={size} className={className} />;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoIcon size={size} />
      <span
        className={`font-extrabold tracking-tight leading-none ${
          onDark ? "text-white" : "text-foreground"
        }`}
        style={{ fontSize: size * 0.62 }}
      >
        Lear<span className={mono ? "" : onDark ? "text-teal-300" : "text-brand-gradient"}>nova</span>
      </span>
    </span>
  );
};

export default Logo;
