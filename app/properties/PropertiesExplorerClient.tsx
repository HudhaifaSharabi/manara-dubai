"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import CompareTray from "../components/ui/CompareTray";
import DubaiInteractiveMap from "./DubaiInteractiveMap";
import { properties, type PropertyCategory } from "../data/properties";
import { useLanguage } from "../context/LanguageContext";
import {
  CURRENCY_LIST,
  useCurrency,
  type CurrencyCode,
} from "../context/CurrencyContext";
import { usePortfolio } from "../context/PortfolioContext";
import {
  ArchArrowUpRight,
  ArchBookmarkIcon,
  ArchCompareIcon,
  ArchSuiteIcon,
  ArchBathIcon,
  ArchAreaIcon,
  Spatial360Icon,
  ArchCloseIcon,
} from "../components/ui/ArchitecturalIcons";

type ViewMode = "split" | "grid" | "map";
type SortKey = "featured" | "price-desc" | "price-asc" | "yield-desc" | "area-desc";

const CATEGORIES: { key: "all" | PropertyCategory; en: string; ar: string }[] = [
  { key: "all", en: "All Types", ar: "كل الفئات" },
  { key: "villa", en: "Villas", ar: "فلل" },
  { key: "penthouse", en: "Penthouses", ar: "بنتهاوس" },
  { key: "mansion", en: "Mansions", ar: "قصور" },
  { key: "duplex", en: "Duplexes", ar: "دوبلكس" },
  { key: "off-plan", en: "Off-Plan", ar: "على الخارطة" },
];

const BED_OPTIONS = [
  { value: "0", en: "Any Beds", ar: "كل الغرف" },
  { value: "3", en: "3+ Beds", ar: "3+ غرف" },
  { value: "4", en: "4+ Beds", ar: "4+ غرف" },
  { value: "6", en: "6+ Beds", ar: "6+ غرف" },
];

export default function PropertiesExplorerClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, isArabic, t } = useLanguage();
  const { currency, setCurrency, formatPrice } = useCurrency();
  const { isFavorite, isCompared, toggleFavorite, toggleCompare } =
    usePortfolio();

  // URL-Driven Filter State (Shareable & Bookmarkable!)
  const category = (searchParams.get("category") ?? "all") as
    | "all"
    | PropertyCategory;
  const enclave = searchParams.get("enclave") ?? "all";
  const minBeds = Number(searchParams.get("beds") ?? "0") || 0;
  const sort = (searchParams.get("sort") ?? "featured") as SortKey;
  const query = searchParams.get("q") ?? "";

  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);

  // Unique Dubai Enclaves from our curated dataset
  const enclaves = useMemo(() => {
    const map = new Map<string, { en: string; ar: string }>();
    properties.forEach((p) => {
      if (!map.has(p.enclave.en)) {
        map.set(p.enclave.en, p.enclave);
      }
    });
    return Array.from(map.values());
  }, []);

  // Update URL search params cleanly without losing scroll position
  const updateParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(searchParams.toString());
      if (!value || value === "all" || value === "0" || value === "featured") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      const qs = next.toString();
      router.replace(qs ? `/properties?${qs}` : "/properties", {
        scroll: false,
      });
    },
    [router, searchParams],
  );

  const clearAllFilters = () => {
    router.replace("/properties", { scroll: false });
  };

  const hasActiveFilters =
    category !== "all" ||
    enclave !== "all" ||
    minBeds > 0 ||
    sort !== "featured" ||
    query.trim().length > 0;

  // Filtered + Sorted Residences
  const filteredProperties = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = properties.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (enclave !== "all" && p.enclave.en !== enclave) return false;
      if (minBeds > 0 && p.beds < minBeds) return false;
      if (q) {
        const haystack =
          `${p.title.en} ${p.title.ar} ${p.location.en} ${p.location.ar} ${p.code}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sort === "price-desc") sorted.sort((a, b) => b.priceAed - a.priceAed);
    if (sort === "price-asc") sorted.sort((a, b) => a.priceAed - b.priceAed);
    if (sort === "yield-desc")
      sorted.sort((a, b) => b.estimatedYieldPct - a.estimatedYieldPct);
    if (sort === "area-desc") sorted.sort((a, b) => b.areaSqFt - a.areaSqFt);
    return sorted;
  }, [category, enclave, minBeds, query, sort]);

  // Smooth GSAP staggered entrance when filter results change
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!listRef.current) return;
      gsap.fromTo(
        ".explorer-card",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.055,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    },
    {
      scope: listRef,
      dependencies: [category, enclave, minBeds, sort, query, viewMode],
    },
  );

  // Scroll card into view smoothly when user clicks a map pin
  const handleSelectPin = (id: string) => {
    setSelectedId(id);
    const el = document.getElementById(`explorer-card-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <div className="relative min-h-screen bg-espresso">
      <Navbar initialSurface="light" />

      <main className="relative z-10 min-h-screen bg-travertine travertine-grain text-espresso md:rounded-b-[36px] shadow-[0_36px_90px_-24px_rgba(22,20,18,0.65)] overflow-x-clip">
        <div className="container mx-auto px-5 md:px-10 pt-28 md:pt-32 pb-20">
          {/* ================================================================
              EDITORIAL PAGE HEADER + VIEW MODE & CURRENCY BAR
              ================================================================ */}
          <div className="flex flex-col gap-6 border-b border-espresso/12 pb-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-3 text-xs font-semibold text-bronze">
                <span className="h-px w-8 bg-bronze" />
                <span
                  className={
                    isArabic
                      ? "tracking-normal text-sm"
                      : "tracking-[0.24em] uppercase"
                  }
                >
                  {isArabic ? "استكشاف محفظة دبي" : "DUBAI PORTFOLIO EXPLORER"}
                </span>
              </div>
              <h1 className="font-editorial mt-3 text-4xl sm:text-5xl md:text-6xl font-light text-espresso leading-tight">
                {isArabic
                  ? "اعثر على منزلك في دبي."
                  : "Discover Your Dubai Residence."}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {/* Typographic Currency Switcher */}
              <div className="flex items-center gap-2.5 border border-espresso/12 bg-alabaster px-4 py-2 rounded-full text-[11px] font-medium tracking-[0.14em]">
                {CURRENCY_LIST.map((code: CurrencyCode, idx) => (
                  <span key={code} className="inline-flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`cursor-pointer transition-colors ${
                        currency === code
                          ? "text-bronze font-semibold"
                          : "text-stone hover:text-espresso"
                      }`}
                    >
                      {code}
                    </button>
                    {idx < CURRENCY_LIST.length - 1 && (
                      <span className="text-espresso/20">/</span>
                    )}
                  </span>
                ))}
              </div>

              {/* Mobile View Mode Switcher (List <-> Full Map) */}
              <div className="inline-flex lg:hidden items-center rounded-full border border-espresso/12 bg-alabaster p-1">
                {(
                  [
                    { key: "grid", en: "List", ar: "القائمة" },
                    { key: "map", en: "Map", ar: "الخريطة" },
                  ] as const
                ).map((mode) => {
                  const active =
                    mode.key === "map"
                      ? viewMode === "map"
                      : viewMode !== "map";
                  return (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => setViewMode(mode.key)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                        active
                          ? "bg-espresso text-travertine"
                          : "text-umber hover:text-espresso"
                      }`}
                    >
                      {isArabic ? mode.ar : mode.en}
                    </button>
                  );
                })}
              </div>

              {/* Desktop View Mode Switcher (Split / Grid / Map) */}
              <div className="hidden lg:inline-flex items-center rounded-full border border-espresso/12 bg-alabaster p-1">
                {(
                  [
                    { key: "split", en: "Split + Map", ar: "قائمة وخريطة" },
                    { key: "grid", en: "Grid", ar: "شبكة" },
                    { key: "map", en: "Full Map", ar: "الخريطة" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.key}
                    type="button"
                    onClick={() => setViewMode(mode.key)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                      viewMode === mode.key
                        ? "bg-espresso text-travertine"
                        : "text-umber hover:text-espresso"
                    }`}
                  >
                    {isArabic ? mode.ar : mode.en}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ================================================================
              URL-DRIVEN ARCHITECTURAL FILTER BAR (Instant Sync with SearchParams)
              ================================================================ */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-12 items-center border-b border-espresso/10 pb-6">
            {/* Search Input */}
            <div className="lg:col-span-3">
              <input
                type="search"
                value={query}
                onChange={(e) => updateParam("q", e.target.value)}
                placeholder={
                  isArabic
                    ? "ابحث باسم العقار أو الحي..."
                    : "Search residence, enclave, code..."
                }
                className="w-full rounded-full border border-espresso/15 bg-alabaster px-4 py-2.5 text-xs text-espresso placeholder:text-stone focus:border-bronze focus:outline-none"
              />
            </div>

            {/* Category Select */}
            <div className="lg:col-span-2">
              <select
                aria-label="Property Category"
                value={category}
                onChange={(e) => updateParam("category", e.target.value)}
                className="w-full rounded-full border border-espresso/15 bg-alabaster px-4 py-2.5 text-xs font-medium text-espresso focus:border-bronze focus:outline-none cursor-pointer"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {isArabic ? c.ar : c.en}
                  </option>
                ))}
              </select>
            </div>

            {/* Dubai Enclave Select */}
            <div className="lg:col-span-3">
              <select
                aria-label="Dubai Enclave"
                value={enclave}
                onChange={(e) => updateParam("enclave", e.target.value)}
                className="w-full rounded-full border border-espresso/15 bg-alabaster px-4 py-2.5 text-xs font-medium text-espresso focus:border-bronze focus:outline-none cursor-pointer"
              >
                <option value="all">
                  {isArabic ? "كل أحياء دبي" : "All Dubai Enclaves"}
                </option>
                {enclaves.map((item) => (
                  <option key={item.en} value={item.en}>
                    {item[locale]}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Bedrooms */}
            <div className="lg:col-span-2">
              <select
                aria-label="Minimum Bedrooms"
                value={String(minBeds)}
                onChange={(e) => updateParam("beds", e.target.value)}
                className="w-full rounded-full border border-espresso/15 bg-alabaster px-4 py-2.5 text-xs font-medium text-espresso focus:border-bronze focus:outline-none cursor-pointer"
              >
                {BED_OPTIONS.map((b) => (
                  <option key={b.value} value={b.value}>
                    {isArabic ? b.ar : b.en}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div className="lg:col-span-2">
              <select
                aria-label="Sort Residences"
                value={sort}
                onChange={(e) => updateParam("sort", e.target.value)}
                className="w-full rounded-full border border-espresso/15 bg-alabaster px-4 py-2.5 text-xs font-medium text-espresso focus:border-bronze focus:outline-none cursor-pointer"
              >
                <option value="featured">
                  {isArabic ? "الترتيب: المختارات" : "Sort: Curated"}
                </option>
                <option value="price-desc">
                  {isArabic ? "السعر: الأعلى أولاً" : "Price: High to Low"}
                </option>
                <option value="price-asc">
                  {isArabic ? "السعر: الأقل أولاً" : "Price: Low to High"}
                </option>
                <option value="yield-desc">
                  {isArabic ? "العائد: الأعلى أولاً" : "Highest Est. Yield"}
                </option>
                <option value="area-desc">
                  {isArabic ? "المساحة: الأكبر أولاً" : "Largest Area"}
                </option>
              </select>
            </div>
          </div>

          {/* Results Summary & Reset */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-umber">
            <span>
              {isArabic
                ? `تم العثور على ${filteredProperties.length} مسكن فاخر في دبي`
                : `Showing ${filteredProperties.length} curated Dubai residences`}
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 text-bronze hover:text-espresso transition-colors cursor-pointer"
              >
                <ArchCloseIcon className="h-3.5 w-3.5" />
                <span>{isArabic ? "إعادة ضبط الفلاتر" : "Reset Filters"}</span>
              </button>
            )}
          </div>

          {/* ================================================================
              DYNAMIC STAGE: SPLIT VIEW (LIST + LIVE MAP) | GRID | FULL MAP
              ================================================================ */}
          {viewMode === "map" ? (
            <div className="mt-6 h-[72vh] min-h-[560px]">
              <DubaiInteractiveMap
                items={filteredProperties}
                hoveredId={hoveredId}
                selectedId={selectedId}
                onHover={setHoveredId}
                onSelect={setSelectedId}
              />
            </div>
          ) : (
            <div
              className={`mt-6 grid gap-8 items-start ${
                viewMode === "split" ? "lg:grid-cols-12" : ""
              }`}
            >
              {/* Residence Cards Column */}
              <div
                ref={listRef}
                className={
                  viewMode === "split"
                    ? "lg:col-span-7 grid gap-6 sm:grid-cols-2"
                    : "grid gap-7 md:grid-cols-2 xl:grid-cols-3"
                }
              >
                {filteredProperties.length > 0 ? (
                  filteredProperties.map((prop) => {
                    const title = prop.title[locale];
                    const location = prop.location[locale];
                    const price = formatPrice(prop.priceAed, locale);
                    const favorited = isFavorite(prop.id);
                    const compared = isCompared(prop.id);
                    const isSyncedActive =
                      hoveredId === prop.id || selectedId === prop.id;

                    return (
                      <article
                        id={`explorer-card-${prop.id}`}
                        key={prop.id}
                        onMouseEnter={() => setHoveredId(prop.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        className={`explorer-card group flex flex-col bg-alabaster border transition-all duration-300 text-start ${
                          isSyncedActive
                            ? "border-bronze shadow-[0_24px_60px_-28px_rgba(166,124,82,0.35)] -translate-y-0.5"
                            : "border-espresso/10 hover:border-bronze/55"
                        }`}
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
                          <Link
                            href={`/property/${prop.id}`}
                            className="block h-full w-full"
                          >
                            <Image
                              src={prop.image}
                              alt={title}
                              fill
                              sizes="(max-width: 1024px) 100vw, 35vw"
                              className="object-cover saturate-[0.92] contrast-[1.03] transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/45 via-transparent to-transparent" />
                          </Link>

                          <span className="pointer-events-none absolute start-3 top-3 bg-espresso/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-sand backdrop-blur-md">
                            {prop.code}
                          </span>

                          <div className="absolute end-3 top-3 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleFavorite(prop.id)}
                              aria-label={isArabic ? "حفظ" : "Save"}
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition cursor-pointer ${
                                favorited
                                  ? "bg-bronze text-travertine"
                                  : "bg-espresso/65 text-travertine hover:bg-bronze"
                              }`}
                            >
                              <ArchBookmarkIcon
                                className="h-3.5 w-3.5"
                                filled={favorited}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleCompare(prop.id)}
                              aria-label={isArabic ? "مقارنة" : "Compare"}
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition cursor-pointer ${
                                compared
                                  ? "bg-travertine text-espresso"
                                  : "bg-espresso/65 text-travertine hover:bg-travertine hover:text-espresso"
                              }`}
                            >
                              <ArchCompareIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-umber">
                            <span
                              className={
                                isArabic
                                  ? "tracking-normal text-xs font-medium text-bronze"
                                  : "tracking-[0.16em] uppercase font-medium text-bronze"
                              }
                            >
                              {location}
                            </span>
                            <span className="text-stone">
                              ~{prop.estimatedYieldPct}% {isArabic ? "عائد" : "Yield"}
                            </span>
                          </div>

                          <h3 className="font-editorial mt-1.5 text-2xl font-normal text-espresso leading-snug transition-colors group-hover:text-bronze-hover truncate">
                            <Link href={`/property/${prop.id}`}>{title}</Link>
                          </h3>

                          <p className="font-editorial mt-2 text-xl font-semibold text-espresso tabular-nums">
                            {price}
                          </p>

                          <div className="mt-3 flex items-center gap-3.5 text-xs text-umber">
                            <span className="inline-flex items-center gap-1">
                              <ArchSuiteIcon className="h-3.5 w-3.5 text-bronze" />
                              {prop.beds}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <ArchBathIcon className="h-3.5 w-3.5 text-bronze" />
                              {prop.baths}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <ArchAreaIcon className="h-3.5 w-3.5 text-bronze" />
                              {prop.areaSqFt.toLocaleString()}{" "}
                              {t.featured.areaUnit}
                            </span>
                          </div>

                          <div className="mt-auto pt-4 flex items-center gap-2 border-t border-espresso/10 mt-4">
                            <Link
                              href={`/property/${prop.id}`}
                              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-[11px] font-medium text-travertine transition hover:bg-bronze ${
                                isArabic
                                  ? "tracking-normal text-xs"
                                  : "tracking-[0.14em] uppercase"
                              }`}
                            >
                              <span>{t.featured.viewDetails}</span>
                              <ArchArrowUpRight className="h-3.5 w-3.5" />
                            </Link>

                            <Link
                              href={prop.tourUrl}
                              className={`group/tour inline-flex items-center justify-center gap-1 rounded-full border border-bronze/60 px-3.5 py-2 text-[11px] font-medium text-espresso transition hover:bg-bronze hover:border-bronze hover:text-travertine ${
                                isArabic
                                  ? "tracking-normal text-xs"
                                  : "tracking-[0.12em] uppercase"
                              }`}
                            >
                              <Spatial360Icon className="h-3.5 w-3.5 text-bronze transition-colors group-hover/tour:text-travertine" />
                              <span>360°</span>
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <div className="col-span-full border border-espresso/12 bg-alabaster py-20 text-center">
                    <p className="font-editorial text-2xl text-espresso">
                      {isArabic
                        ? "لم نجد مساكن تطابق الفلاتر الحالية."
                        : "No Dubai residences match these filters."}
                    </p>
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="mt-5 rounded-full bg-espresso px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-travertine transition hover:bg-bronze cursor-pointer"
                    >
                      {isArabic ? "عرض كل المساكن" : "Show All Residences"}
                    </button>
                  </div>
                )}
              </div>

              {/* Sticky Interactive Architectural Dubai Map (Split View — desktop; mobile uses top Map tab) */}
              {viewMode === "split" && (
                <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 h-[520px] lg:h-[calc(100svh-7.5rem)]">
                  <DubaiInteractiveMap
                    items={filteredProperties}
                    hoveredId={hoveredId}
                    selectedId={selectedId}
                    onHover={setHoveredId}
                    onSelect={handleSelectPin}
                  />
                </aside>
              )}
            </div>
          )}
        </div>
      </main>

      <CompareTray />
      <Footer />
    </div>
  );
}
