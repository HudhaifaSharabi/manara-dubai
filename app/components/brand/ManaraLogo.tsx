"use client";

import { useLanguage } from "../../context/LanguageContext";

type ManaraLogoProps = {
  variant?: "dark" | "light";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};

/**
 * Redrawn precision vector SVG of the signature Burj Al Arab "A" in MANARA:
 * - Slightly angled architectural mast rising into a sharp spire apex
 * - Iconic cantilevered helipad jutting cleanly to the left
 * - Graceful billowing convex sail curve forming the right leg of the "A"
 * - Crisp classic serif crossbar & baseline feet for effortless readability
 */
export function BurjAlArabLetterA({
  color = "currentColor",
  className = "inline-block h-[1.32em] w-auto align-baseline -mb-[0.02em]",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="A"
      className={className}
    >
      {/* Needle spire rising above the mast */}
      <path
        d="M21.8 2.5L23.4 20.5H20.2L21.8 2.5Z"
        fill={color}
      />

      {/* Iconic cantilevered Burj Al Arab helipad jutting left */}
      <path
        d="M8.5 28.4L19.8 27.6L19.4 31.2L10.8 29.9C9.4 29.7 8.5 29.1 8.5 28.4Z"
        fill={color}
      />

      {/* Left structural mast leg (angled subtly like an A) */}
      <path
        d="M19.8 19.5L23.5 19.5L14.2 73.5H10.1L19.8 19.5Z"
        fill={color}
      />

      {/* Curved convex Burj Al Arab sail right leg */}
      <path
        d="M22.2 21.5C36.8 28.6 47.6 47.2 53.4 73.5H46.8C42.2 50.6 33.4 34.4 21.4 25.4L22.2 21.5Z"
        fill={color}
      />

      {/* Crisp horizontal A crossbar bridging mast & sail */}
      <rect x="14.5" y="54.2" width="30.5" height="2.6" fill={color} />

      {/* Left & Right classical baseline serif feet */}
      <path d="M5.5 73.5H19.5V75.6H5.5V73.5Z" fill={color} />
      <path d="M41.5 73.5H59.5V75.6H41.5V73.5Z" fill={color} />
    </svg>
  );
}

/**
 * Unified MANARA typographic wordmark (used across both English and Arabic
 * for unmistakable global luxury brand recognition, like Cartier / Emaar / Omniyat).
 */
export default function ManaraLogo({
  variant = "dark",
  showTagline = true,
  size = "md",
  className = "",
}: ManaraLogoProps) {
  const { t, isArabic } = useLanguage();

  const fillHex = variant === "light" ? "#F5F1EA" : "#161412";
  const textColor = variant === "light" ? "text-travertine" : "text-espresso";
  const subColor = variant === "light" ? "text-travertine/65" : "text-umber";

  const sizeClass =
    size === "sm"
      ? "text-[1.3rem]"
      : size === "lg"
        ? "text-[2.1rem]"
        : "text-[1.6rem]";

  return (
    <div className={`inline-flex flex-col leading-none select-none ${className}`}>
      {/* Always LTR so the M-[Burj Al Arab A]-N-A-R-A signature mark stays unified in EN & AR */}
      <span
        dir="ltr"
        aria-label="MANARA"
        className={`inline-flex items-baseline font-medium tracking-[0.04em] ${sizeClass} ${textColor}`}
        style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
      >
        <span>M</span>
        <BurjAlArabLetterA
          color={fillHex}
          className="inline-block h-[1.18em] w-auto align-baseline -mx-[0.06em] translate-y-[0.02em]"
        />
        <span>N</span>
        <span>A</span>
        <span>R</span>
        <span>A</span>
      </span>

      {showTagline && (
        <span
          className={`mt-1 text-[9px] uppercase whitespace-nowrap ${subColor} ${
            isArabic ? "tracking-normal text-[10px]" : "tracking-[0.26em]"
          }`}
        >
          {t.brand.tagline}
        </span>
      )}
    </div>
  );
}
