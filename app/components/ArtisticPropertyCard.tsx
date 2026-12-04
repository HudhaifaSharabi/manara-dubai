"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArchArrowUpRight,
  ArchBookmarkIcon,
  ArchCompareIcon,
  ArchSuiteIcon,
  ArchBathIcon,
  ArchAreaIcon,
  Spatial360Icon,
} from "./ui/ArchitecturalIcons";
import { useLanguage } from "../context/LanguageContext";
import { useCurrency } from "../context/CurrencyContext";
import { usePortfolio } from "../context/PortfolioContext";
import type { Property } from "../data/properties";

type ArtisticPropertyCardProps = {
  property: Property;
};

/**
 * Unboxed Editorial Museum Residence Plate with Always-Visible Actions
 */
export default function ArtisticPropertyCard({
  property,
}: ArtisticPropertyCardProps) {
  const { locale, t, isArabic } = useLanguage();
  const { formatPrice } = useCurrency();
  const { isFavorite, isCompared, toggleFavorite, toggleCompare } =
    usePortfolio();

  const title = property.title[locale];
  const location = property.location[locale];
  const formattedPrice = formatPrice(property.priceAed, locale);
  const favorited = isFavorite(property.id);
  const compared = isCompared(property.id);

  return (
    <article className="group flex flex-col text-start">
      {/* Pure Sharp Architectural Image Frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
        <Link href={`/property/${property.id}`} className="block h-full w-full">
          <Image
            src={property.image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover saturate-[0.9] contrast-[1.04] transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/40 via-transparent to-transparent transition-opacity duration-500" />
        </Link>

        <div className="absolute end-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavorite(property.id)}
            aria-label={isArabic ? "حفظ" : "Save"}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition cursor-pointer ${
              favorited
                ? "bg-bronze text-travertine"
                : "bg-espresso/65 text-travertine hover:bg-bronze"
            }`}
          >
            <ArchBookmarkIcon className="h-4 w-4" filled={favorited} />
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(property.id)}
            aria-label={isArabic ? "مقارنة" : "Compare"}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition cursor-pointer ${
              compared
                ? "bg-travertine text-espresso"
                : "bg-espresso/65 text-travertine hover:bg-travertine hover:text-espresso"
            }`}
          >
            <ArchCompareIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Editorial Details & Always-Visible Actions */}
      <div className="mt-3.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-[11px] text-umber">
          <span
            className={
              isArabic ? "tracking-normal text-xs" : "tracking-[0.18em] uppercase"
            }
          >
            {location}
          </span>
          <span className="text-bronze font-medium">
            ~{property.estimatedYieldPct}%
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-editorial text-2xl font-normal text-espresso leading-snug transition-colors group-hover:text-bronze-hover truncate">
            <Link href={`/property/${property.id}`}>{title}</Link>
          </h3>
          <span className="font-editorial text-lg font-semibold text-espresso whitespace-nowrap tabular-nums">
            {formattedPrice}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-umber">
          <span className="inline-flex items-center gap-1">
            <ArchSuiteIcon className="h-3.5 w-3.5 text-bronze" />
            {property.beds}
          </span>
          <span className="inline-flex items-center gap-1">
            <ArchBathIcon className="h-3.5 w-3.5 text-bronze" />
            {property.baths}
          </span>
          <span className="inline-flex items-center gap-1">
            <ArchAreaIcon className="h-3.5 w-3.5 text-bronze" />
            {property.areaSqFt.toLocaleString()} {t.featured.areaUnit}
          </span>
        </div>

        <div className="mt-1 flex items-center gap-2 border-t border-espresso/10 pt-3">
          <Link
            href={`/property/${property.id}`}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-medium text-travertine transition hover:bg-bronze ${
              isArabic ? "tracking-normal text-sm" : "tracking-[0.12em] uppercase"
            }`}
          >
            <span>{t.featured.viewDetails}</span>
            <ArchArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <Link
            href={property.tourUrl}
            className={`group/tour inline-flex items-center justify-center gap-1.5 rounded-full border border-bronze/60 px-4 py-2 text-xs font-medium text-espresso transition hover:bg-bronze hover:border-bronze hover:text-travertine ${
              isArabic ? "tracking-normal text-sm" : "tracking-[0.1em] uppercase"
            }`}
          >
            <Spatial360Icon className="h-3.5 w-3.5 text-bronze transition-colors group-hover/tour:text-travertine" />
            <span>{t.featured.immersiveTour}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
