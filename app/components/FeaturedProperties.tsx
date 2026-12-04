"use client";

import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArchBookmarkIcon } from "./ui/ArchitecturalIcons";
import ArtisticPropertyCard from "./ArtisticPropertyCard";
import { properties, type PropertyCategory } from "../data/properties";
import { useLanguage } from "../context/LanguageContext";
import {
  CURRENCY_LIST,
  useCurrency,
  type CurrencyCode,
} from "../context/CurrencyContext";
import { usePortfolio } from "../context/PortfolioContext";

gsap.registerPlugin(ScrollTrigger);

type FilterKey = "all" | PropertyCategory | "saved";

const FILTER_TABS: { key: FilterKey; en: string; ar: string }[] = [
  { key: "all", en: "All Residences", ar: "الكل" },
  { key: "villa", en: "Villas", ar: "فلل" },
  { key: "penthouse", en: "Penthouses", ar: "بنتهاوس" },
  { key: "mansion", en: "Mansions", ar: "قصور" },
  { key: "off-plan", en: "Off-Plan", ar: "على الخارطة" },
];

export default function FeaturedProperties() {
  const { t, isArabic } = useLanguage();
  const { currency, setCurrency } = useCurrency();
  const { favorites } = usePortfolio();

  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [showAll, setShowAll] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);

  const filteredList = useMemo(() => {
    if (activeFilter === "saved") {
      return properties.filter((p) => favorites.includes(p.id));
    }
    if (activeFilter === "all") {
      return showAll ? properties : properties.slice(0, 6);
    }
    return properties.filter((p) => p.category === activeFilter);
  }, [activeFilter, favorites, showAll]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          ".property-card",
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 78%",
              once: true,
            },
          },
        );
      }, sectionRef);

      return () => ctx.revert();
    },
    { scope: sectionRef, dependencies: [activeFilter, showAll] },
  );

  return (
    <section
      id="collection"
      ref={sectionRef}
      className="relative w-full bg-travertine pb-28 pt-14 text-espresso"
      aria-labelledby="featured-properties-heading"
    >
      <div className="container mx-auto px-5 md:px-8">
        {/* Section Editorial Header + Multi-Currency Switcher */}
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-bronze" />
              <span
                className={`text-xs font-semibold text-bronze ${
                  isArabic
                    ? "tracking-normal text-sm"
                    : "tracking-[0.24em] uppercase"
                }`}
              >
                {t.featured.eyebrow}
              </span>
            </div>

            <h2
              id="featured-properties-heading"
              className="font-editorial mt-4 text-4xl sm:text-5xl md:text-6xl font-normal text-espresso leading-tight"
            >
              {t.featured.heading}
            </h2>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-umber">
              {t.featured.subtitle}
            </p>
          </div>

          {/* Sculptural Multi-Currency Pill Switcher (AED / USD / SAR / EUR) */}
          <div className="flex flex-col items-start lg:items-end gap-2">
            <span
              className={`text-[10px] font-medium text-stone ${
                isArabic ? "tracking-normal text-xs" : "tracking-[0.2em] uppercase"
              }`}
            >
              {isArabic ? "عملة العرض الفوري" : "Display Currency"}
            </span>
            <div
              role="group"
              aria-label="Currency Selector"
              className="inline-flex items-center rounded-full border border-espresso/12 bg-alabaster p-1 shadow-sm"
            >
              {CURRENCY_LIST.map((code: CurrencyCode) => {
                const selected = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    aria-pressed={selected}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-[0.12em] transition-all duration-300 cursor-pointer ${
                      selected
                        ? "bg-espresso text-travertine shadow-sm"
                        : "text-umber hover:text-espresso"
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Minimalist Architectural Category Filter Bar */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-y border-espresso/10 py-4">
          <div className="flex flex-wrap items-center gap-2">
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveFilter(tab.key)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-300 cursor-pointer ${
                    isArabic ? "tracking-normal text-sm" : "tracking-[0.14em] uppercase"
                  } ${
                    active
                      ? "bg-espresso text-travertine"
                      : "border border-espresso/12 bg-alabaster text-umber hover:border-bronze hover:text-espresso"
                  }`}
                >
                  {isArabic ? tab.ar : tab.en}
                </button>
              );
            })}

            {favorites.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveFilter("saved")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all duration-300 cursor-pointer ${
                  activeFilter === "saved"
                    ? "bg-bronze text-travertine"
                    : "border border-bronze/40 bg-alabaster text-bronze hover:bg-bronze/10"
                }`}
              >
                <ArchBookmarkIcon className="h-3.5 w-3.5" filled />
                <span>
                  {isArabic
                    ? `المفضلة (${favorites.length})`
                    : `Saved (${favorites.length})`}
                </span>
              </button>
            )}
          </div>

          <span className="text-xs text-stone">
            {isArabic
              ? `عرض ${filteredList.length} من ${properties.length} مسكن في دبي`
              : `Showing ${filteredList.length} of ${properties.length} Dubai Residences`}
          </span>
        </div>

        {/* Editorial Residence Grid */}
        {filteredList.length > 0 ? (
          <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {filteredList.map((prop) => (
              <ArtisticPropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-espresso/10 bg-alabaster py-16 text-center text-umber">
            {isArabic
              ? "لا توجد مساكن محفوظة حالياً في هذه الفئة."
              : "No residences currently match this selection."}
          </div>
        )}

        {/* Expand Full 9-Residence Dubai Portfolio Toggle */}
        {activeFilter === "all" && properties.length > 6 && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className={`rounded-full border border-espresso/20 bg-alabaster px-8 py-3.5 text-xs font-semibold text-espresso transition-all duration-300 hover:border-bronze hover:bg-espresso hover:text-travertine cursor-pointer ${
                isArabic ? "tracking-normal text-sm" : "tracking-[0.18em] uppercase"
              }`}
            >
              {showAll
                ? isArabic
                  ? "عرض المختارات الأساسية"
                  : "Show Curated Six"
                : isArabic
                  ? `استعراض كامل المحفظة (${properties.length} مساكن)`
                  : `View Full Portfolio (${properties.length} Residences)`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
