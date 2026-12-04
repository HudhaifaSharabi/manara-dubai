"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArchArrowUpRight,
  Spatial360Icon,
  ArchSuiteIcon,
  ArchBathIcon,
  ArchAreaIcon,
  ArchBookmarkIcon,
  ArchCompareIcon,
  ArchShareIcon,
  ArchCheckIcon,
} from "./ui/ArchitecturalIcons";
import { useLanguage } from "../context/LanguageContext";
import { useCurrency } from "../context/CurrencyContext";
import { usePortfolio } from "../context/PortfolioContext";
import type { Property } from "../data/properties";

type ArtisticPropertyCardProps = {
  property: Property;
};

export default function ArtisticPropertyCard({
  property,
}: ArtisticPropertyCardProps) {
  const { locale, t, isArabic } = useLanguage();
  const { formatPrice } = useCurrency();
  const { isFavorite, isCompared, toggleFavorite, toggleCompare } =
    usePortfolio();

  const [copied, setCopied] = useState(false);

  const title = property.title[locale];
  const location = property.location[locale];
  const formattedPrice = formatPrice(property.priceAed, locale);
  const status = property.status[locale];
  const tag = property.tag?.[locale];

  const favorited = isFavorite(property.id);
  const compared = isCompared(property.id);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/property/${property.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback silent
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="property-card group relative flex flex-col overflow-hidden rounded-2xl border border-espresso/10 bg-alabaster text-start transition-all duration-500 hover:-translate-y-1 hover:border-bronze/45 hover:shadow-[0_26px_65px_-28px_rgba(22,20,18,0.2)]">
      {/* Editorial Photography Frame */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-sand">
        <Link href={`/property/${property.id}`} className="block h-full w-full">
          <Image
            src={property.image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/55 via-espresso/5 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-65" />
        </Link>

        {/* Top Badges & Working Micro-Actions (Zero Dead Buttons!) */}
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-travertine/92 px-3 py-1 text-[11px] font-medium text-espresso backdrop-blur-md">
              {status}
            </span>
            {tag ? (
              <span className="rounded-full bg-bronze px-3 py-1 text-[11px] font-medium text-travertine">
                {tag}
              </span>
            ) : null}
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleFavorite(property.id)}
              aria-label={isArabic ? "حفظ في المفضلة" : "Save residence"}
              aria-pressed={favorited}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 cursor-pointer ${
                favorited
                  ? "border-bronze bg-bronze text-travertine"
                  : "border-travertine/30 bg-espresso/55 text-travertine hover:border-bronze-light hover:bg-espresso/85"
              }`}
            >
              <ArchBookmarkIcon className="h-3.5 w-3.5" filled={favorited} />
            </button>

            <button
              type="button"
              onClick={() => toggleCompare(property.id)}
              aria-label={isArabic ? "إضافة للمقارنة" : "Compare residence"}
              aria-pressed={compared}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 cursor-pointer ${
                compared
                  ? "border-sand bg-travertine text-espresso"
                  : "border-travertine/30 bg-espresso/55 text-travertine hover:border-bronze-light hover:bg-espresso/85"
              }`}
            >
              <ArchCompareIcon className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label={isArabic ? "مشاركة الرابط" : "Share residence"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-travertine/30 bg-espresso/55 text-travertine backdrop-blur-md transition-all duration-300 hover:border-bronze-light hover:bg-espresso/85 cursor-pointer"
            >
              {copied ? (
                <ArchCheckIcon className="h-3.5 w-3.5 text-bronze-light" />
              ) : (
                <ArchShareIcon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Bottom 360° Spatial Indicator + Code */}
        <div className="pointer-events-none absolute bottom-3.5 inset-x-4 flex items-center justify-between text-travertine">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-travertine/25 bg-espresso/60 px-3 py-1 text-[11px] font-medium backdrop-blur-md">
            <Spatial360Icon className="h-3.5 w-3.5 text-bronze-light" />
            <span>360° Ready</span>
          </span>
          <span className="font-mono text-[10px] tracking-[0.18em] text-travertine/75 uppercase">
            {property.code}
          </span>
        </div>
      </div>

      {/* Editorial Information Body */}
      <div className="flex flex-1 flex-col p-6">
        <div>
          <p
            className={`text-[11px] font-medium text-bronze ${
              isArabic ? "tracking-normal text-xs" : "tracking-[0.18em] uppercase"
            }`}
          >
            {location}
          </p>
          <h3 className="font-editorial mt-1.5 text-2xl font-medium text-espresso leading-snug transition-colors group-hover:text-bronze-hover">
            <Link href={`/property/${property.id}`}>{title}</Link>
          </h3>
        </div>

        {/* Dynamic Multi-Currency Guide Price + Est. Prime Yield */}
        <div className="mt-4 flex items-baseline justify-between gap-2 border-y border-espresso/10 py-3.5">
          <span className="font-editorial text-2xl font-semibold text-espresso tabular-nums">
            {formattedPrice}
          </span>
          <span className="rounded-full bg-sand-soft px-2.5 py-0.5 text-[11px] font-medium text-umber whitespace-nowrap">
            {isArabic
              ? `عائد ~${property.estimatedYieldPct}%`
              : `~${property.estimatedYieldPct}% Yield`}
          </span>
        </div>

        {/* Architectural Specs */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-umber">
          <div className="flex items-center gap-1.5 rounded-xl bg-sand-soft/75 px-3 py-2">
            <ArchSuiteIcon className="h-4 w-4 text-bronze shrink-0" />
            <span className="truncate">
              {property.beds} {t.featured.beds}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-sand-soft/75 px-3 py-2">
            <ArchBathIcon className="h-4 w-4 text-bronze shrink-0" />
            <span className="truncate">
              {property.baths} {t.featured.baths}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-sand-soft/75 px-3 py-2">
            <ArchAreaIcon className="h-3.5 w-3.5 text-bronze shrink-0" />
            <span className="truncate">
              {property.areaSqFt.toLocaleString()} {t.featured.areaUnit}
            </span>
          </div>
        </div>

        {/* Dual Action Footer */}
        <div className="mt-6 pt-1 flex items-center gap-2.5">
          <Link
            href={`/property/${property.id}`}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-espresso px-4 py-2.5 text-xs font-medium text-travertine transition-colors duration-300 hover:bg-bronze ${
              isArabic ? "tracking-normal text-sm" : "tracking-[0.12em] uppercase"
            }`}
          >
            <span>{t.featured.viewDetails}</span>
            <ArchArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <Link
            href={property.tourUrl}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-espresso/15 bg-travertine px-4 py-2.5 text-xs font-medium text-espresso transition-colors duration-300 hover:border-bronze hover:text-bronze ${
              isArabic ? "tracking-normal text-sm" : "tracking-[0.1em] uppercase"
            }`}
          >
            <Spatial360Icon className="h-4 w-4 text-bronze" />
            <span>{t.featured.immersiveTour}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
