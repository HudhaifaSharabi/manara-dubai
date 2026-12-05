"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { properties, type Property } from "../data/properties";
import { useLanguage } from "../context/LanguageContext";
import {
  CURRENCY_LIST,
  useCurrency,
  type CurrencyCode,
} from "../context/CurrencyContext";
import { usePortfolio } from "../context/PortfolioContext";
import {
  ArchArrowUpRight,
  ArchCloseIcon,
  ArchPlusIcon,
  ArchShareIcon,
  ArchCheckIcon,
  ArchZenithStarIcon,
  Spatial360Icon,
} from "../components/ui/ArchitecturalIcons";

export default function CompareStudioClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, isArabic, t } = useLanguage();
  const { currency, setCurrency, formatPrice } = useCurrency();
  const { compareIds, toggleCompare, clearCompare } = usePortfolio();

  const [copiedLink, setCopiedLink] = useState(false);

  // Support shareable ?ids=1,2,3 OR fall back cleanly to localStorage compareIds
  const urlIds = useMemo(() => {
    const raw = searchParams.get("ids");
    if (!raw) return null;
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter((id) => properties.some((p) => p.id === id))
      .slice(0, 3);
  }, [searchParams]);

  const activeIds = urlIds && urlIds.length > 0 ? urlIds : compareIds;

  const comparedProperties: Property[] = useMemo(
    () =>
      activeIds
        .map((id) => properties.find((p) => p.id === id))
        .filter((p): p is Property => Boolean(p)),
    [activeIds],
  );

  const availableToAdd = useMemo(
    () => properties.filter((p) => !activeIds.includes(p.id)),
    [activeIds],
  );

  const syncIds = (nextIds: string[]) => {
    if (urlIds) {
      if (nextIds.length === 0) {
        router.replace("/compare", { scroll: false });
      } else {
        router.replace(`/compare?ids=${nextIds.join(",")}`, { scroll: false });
      }
    }
  };

  const handleAddResidence = (id: string) => {
    if (!id || activeIds.includes(id)) return;
    if (urlIds) {
      syncIds([...activeIds, id].slice(0, 3));
    } else {
      toggleCompare(id);
    }
  };

  const handleRemoveResidence = (id: string) => {
    if (urlIds) {
      syncIds(activeIds.filter((item) => item !== id));
    } else {
      toggleCompare(id);
    }
  };

  const handleLoadTrophyPreset = () => {
    router.replace("/compare?ids=1,2,3", { scroll: false });
  };

  const handleShareCompare = async () => {
    const shareUrl = `${window.location.origin}/compare?ids=${activeIds.join(",")}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Silent fallback
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  // Compute subtle "Best Metric" leaders across compared residences
  const maxYield = Math.max(
    ...comparedProperties.map((p) => p.estimatedYieldPct),
    0,
  );
  const maxArea = Math.max(...comparedProperties.map((p) => p.areaSqFt), 0);
  const bestPricePerSqFt = Math.min(
    ...comparedProperties.map((p) => Math.round(p.priceAed / p.areaSqFt)),
    Infinity,
  );

  const emptySlotsCount = Math.max(0, 3 - comparedProperties.length);

  return (
    <div className="relative min-h-screen bg-espresso">
      <Navbar initialSurface="light" />

      <main className="relative z-10 min-h-screen bg-travertine travertine-grain text-espresso md:rounded-b-[36px] shadow-[0_36px_90px_-24px_rgba(22,20,18,0.65)] overflow-x-clip">
        <div className="container mx-auto px-5 md:px-10 pt-28 md:pt-32 pb-24">
          {/* Header Row */}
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
                  {isArabic ? "استوديو المقارنة الخاصة" : "SIDE-BY-SIDE COMPARISON STUDIO"}
                </span>
              </div>
              <h1 className="font-editorial mt-3 text-4xl sm:text-5xl md:text-6xl font-light text-espresso leading-tight">
                {isArabic
                  ? "قارن بين خياراتك بوضوح."
                  : "Compare Up to Three Residences."}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Currency Switcher */}
              <div className="flex items-center gap-2.5 rounded-full border border-espresso/12 bg-alabaster px-4 py-2 text-[11px] font-medium tracking-[0.14em]">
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

              {comparedProperties.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleShareCompare}
                    className="inline-flex items-center gap-1.5 rounded-full border border-espresso/15 bg-alabaster px-4 py-2 text-xs font-medium text-espresso transition hover:border-bronze hover:text-bronze cursor-pointer"
                  >
                    {copiedLink ? (
                      <ArchCheckIcon className="h-3.5 w-3.5 text-bronze" />
                    ) : (
                      <ArchShareIcon className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {copiedLink
                        ? isArabic
                          ? "تم نسخ الرابط"
                          : "Link Copied"
                        : isArabic
                          ? "مشاركة المقارنة"
                          : "Share Comparison"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      clearCompare();
                      router.replace("/compare", { scroll: false });
                    }}
                    className="rounded-full border border-espresso/12 px-4 py-2 text-xs text-umber hover:border-espresso hover:text-espresso transition cursor-pointer"
                  >
                    {isArabic ? "مسح الكل" : "Clear All"}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Empty State with 1-Click Luxury Preset */}
          {comparedProperties.length === 0 ? (
            <div className="mt-14 border border-espresso/12 bg-alabaster px-6 py-20 text-center">
              <p className="font-editorial text-3xl sm:text-4xl text-espresso">
                {isArabic
                  ? "لم تختر مساكن للمقارنة بعد."
                  : "No Residences Selected Yet."}
              </p>
              <p className="mx-auto mt-3 max-w-lg text-sm text-umber">
                {isArabic
                  ? "اختر حتى 3 عقارات من محفظة دبي لمقارنة السعر، رسوم 4% DLD، العائد الإيجاري المتوقع، والمساحة جنباً إلى جنب."
                  : "Pick up to 3 Dubai residences to compare price, official 4% DLD fee, estimated rental yield, and built-up area side by side."}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={handleLoadTrophyPreset}
                  className="rounded-full bg-espresso px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-travertine transition hover:bg-bronze cursor-pointer"
                >
                  {isArabic
                    ? "قارن أبرز 3 عقارات في دبي"
                    : "Compare Top 3 Dubai Estates"}
                </button>
                <Link
                  href="/properties"
                  className="rounded-full border border-espresso/20 bg-travertine px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-espresso transition hover:border-bronze hover:text-bronze"
                >
                  {isArabic ? "تصفح كل العقارات" : "Browse All Residences"}
                </Link>
              </div>
            </div>
          ) : (
            /* ================================================================
               ARCHITECTURAL 3-COLUMN SIDE-BY-SIDE COMPARISON STUDIO
               ================================================================ */
            <div className="mt-10 grid gap-6 lg:grid-cols-3 items-stretch">
              {comparedProperties.map((prop) => {
                const title = prop.title[locale];
                const location = prop.location[locale];
                const dldFeeAed = Math.round(prop.priceAed * 0.04);
                const annualRentAed = Math.round(
                  prop.priceAed * (prop.estimatedYieldPct / 100),
                );
                const pricePerSqFtAed = Math.round(prop.priceAed / prop.areaSqFt);

                const isYieldLeader =
                  comparedProperties.length > 1 &&
                  prop.estimatedYieldPct === maxYield;
                const isAreaLeader =
                  comparedProperties.length > 1 && prop.areaSqFt === maxArea;
                const isValueLeader =
                  comparedProperties.length > 1 &&
                  pricePerSqFtAed === bestPricePerSqFt;

                return (
                  <article
                    key={prop.id}
                    className="flex flex-col border border-espresso/12 bg-alabaster text-start shadow-[0_24px_65px_-34px_rgba(22,20,18,0.18)]"
                  >
                    {/* Visual Photo Header */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
                      <Link
                        href={`/property/${prop.id}`}
                        className="block h-full w-full"
                      >
                        <Image
                          src={prop.image}
                          alt={title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 33vw"
                          className="object-cover saturate-[0.92] contrast-[1.03] transition-transform duration-700 hover:scale-105"
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveResidence(prop.id)}
                        aria-label="Remove residence"
                        className="absolute end-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-espresso/75 text-travertine backdrop-blur-md transition hover:bg-bronze cursor-pointer"
                      >
                        <ArchCloseIcon className="h-4 w-4" />
                      </button>
                      <span className="absolute start-3 top-3 bg-espresso/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-sand backdrop-blur-md">
                        {prop.code}
                      </span>
                    </div>

                    {/* Details Ledger */}
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-bronze">
                        {location}
                      </p>
                      <h2 className="font-editorial mt-1 text-2xl sm:text-3xl font-normal text-espresso leading-tight">
                        <Link
                          href={`/property/${prop.id}`}
                          className="hover:text-bronze-hover transition-colors"
                        >
                          {title}
                        </Link>
                      </h2>

                      <p className="font-editorial mt-3 text-2xl font-semibold text-espresso tabular-nums">
                        {formatPrice(prop.priceAed, locale)}
                      </p>

                      {/* Structured Financial & Architectural Comparison Rows */}
                      <dl className="mt-5 divide-y divide-espresso/10 border-y border-espresso/10 text-xs">
                        <div className="flex items-center justify-between py-3">
                          <dt className="text-umber">
                            {isArabic ? "رسوم دبي (4% DLD)" : "Dubai 4% DLD Fee"}
                          </dt>
                          <dd className="font-semibold text-espresso tabular-nums">
                            {formatPrice(dldFeeAed, locale)}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between py-3">
                          <dt className="text-umber">
                            {isArabic ? "السعر لكل قدم²" : "Price per sq.ft"}
                          </dt>
                          <dd
                            className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                              isValueLeader ? "text-bronze" : "text-espresso"
                            }`}
                          >
                            {isValueLeader && (
                              <ArchZenithStarIcon className="h-3.5 w-3.5" />
                            )}
                            <span>{formatPrice(pricePerSqFtAed, locale)}</span>
                          </dd>
                        </div>

                        <div className="flex items-center justify-between py-3">
                          <dt className="text-umber">
                            {isArabic ? "العائد السنوي المتوقع" : "Est. Annual Yield"}
                          </dt>
                          <dd
                            className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                              isYieldLeader ? "text-bronze" : "text-espresso"
                            }`}
                          >
                            {isYieldLeader && (
                              <ArchZenithStarIcon className="h-3.5 w-3.5" />
                            )}
                            <span>~{prop.estimatedYieldPct}%</span>
                          </dd>
                        </div>

                        <div className="flex items-center justify-between py-3">
                          <dt className="text-umber">
                            {isArabic ? "الإيجار السنوي المتوقع" : "Est. Annual Rent"}
                          </dt>
                          <dd className="font-medium text-espresso tabular-nums">
                            {formatPrice(annualRentAed, locale)}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between py-3">
                          <dt className="text-umber">
                            {isArabic ? "المساحة المبنية" : "Built-up Area"}
                          </dt>
                          <dd
                            className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                              isAreaLeader ? "text-bronze" : "text-espresso"
                            }`}
                          >
                            {isAreaLeader && (
                              <ArchZenithStarIcon className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {prop.areaSqFt.toLocaleString()}{" "}
                              {t.featured.areaUnit}
                            </span>
                          </dd>
                        </div>

                        <div className="flex items-center justify-between py-3">
                          <dt className="text-umber">
                            {isArabic ? "الغرف / الحمامات" : "Beds / Baths"}
                          </dt>
                          <dd className="font-medium text-espresso">
                            {prop.beds} {t.featured.beds} · {prop.baths}{" "}
                            {t.featured.baths}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between py-3">
                          <dt className="text-umber">
                            {isArabic ? "الحالة" : "Availability"}
                          </dt>
                          <dd className="font-medium text-espresso">
                            {prop.status[locale]}
                          </dd>
                        </div>
                      </dl>

                      {/* Key Highlights */}
                      <ul className="mt-4 space-y-2 text-xs text-umber">
                        {prop.highlights[locale].slice(0, 3).map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-bronze shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Dual Pill Actions */}
                      <div className="mt-auto pt-6 flex items-center gap-2">
                        <Link
                          href={`/property/${prop.id}`}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-espresso px-4 py-2.5 text-xs font-medium text-travertine transition hover:bg-bronze ${
                            isArabic
                              ? "tracking-normal text-sm"
                              : "tracking-[0.14em] uppercase"
                          }`}
                        >
                          <span>{t.featured.viewDetails}</span>
                          <ArchArrowUpRight className="h-3.5 w-3.5" />
                        </Link>

                        <Link
                          href={prop.tourUrl}
                          className="group/tour inline-flex items-center justify-center gap-1.5 rounded-full border border-bronze/65 px-4 py-2.5 text-xs font-medium text-espresso transition hover:bg-bronze hover:border-bronze hover:text-travertine"
                        >
                          <Spatial360Icon className="h-3.5 w-3.5 text-bronze transition-colors group-hover/tour:text-travertine" />
                          <span>360°</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Empty Add-Residence Slots (up to 3 total) */}
              {Array.from({ length: emptySlotsCount }).map((_, idx) => (
                <div
                  key={`empty-slot-${idx}`}
                  className="flex flex-col items-center justify-center border border-dashed border-espresso/20 bg-alabaster/50 p-8 text-center min-h-[420px]"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-bronze/40 bg-travertine text-bronze">
                    <ArchPlusIcon className="h-5 w-5" />
                  </span>

                  <p className="font-editorial mt-4 text-2xl text-espresso">
                    {isArabic ? "أضف مسكناً للمقارنة" : "Add a Residence"}
                  </p>
                  <p className="mt-1.5 text-xs text-umber">
                    {isArabic
                      ? "اختر من محفظة دبي للمقارنة المباشرة"
                      : "Select from our Dubai collection"}
                  </p>

                  <select
                    aria-label="Add residence to compare"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) handleAddResidence(e.target.value);
                    }}
                    className="mt-5 w-full max-w-xs rounded-full border border-espresso/20 bg-travertine px-4 py-2.5 text-xs font-medium text-espresso focus:border-bronze focus:outline-none cursor-pointer"
                  >
                    <option value="" disabled>
                      {isArabic ? "— اختر مسكناً —" : "— Choose Residence —"}
                    </option>
                    {availableToAdd.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title[locale]} ({item.enclave[locale]})
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
