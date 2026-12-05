"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  properties,
  type Property,
  type PropertyCategory,
} from "../data/properties";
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
} from "./ui/ArchitecturalIcons";

gsap.registerPlugin(ScrollTrigger);

type FilterKey = "all" | PropertyCategory | "saved";

const FILTER_TABS: { key: FilterKey; en: string; ar: string }[] = [
  { key: "all", en: "All", ar: "الكل" },
  { key: "villa", en: "Villas", ar: "فلل" },
  { key: "penthouse", en: "Penthouses", ar: "بنتهاوس" },
  { key: "mansion", en: "Mansions", ar: "قصور" },
  { key: "off-plan", en: "Off-Plan", ar: "على الخارطة" },
];

/**
 * Grand 50vh Architectural Photo Frame with 3D Tilt, Bronze Sunlight Sheen,
 * Editorial Leica Color Harmony, and Clamped Floating Cursor Lens.
 */
function InteractiveMuseumFrame({
  property,
  title,
  indexLabel,
  viewLabel,
  isArabic,
  isCenter,
}: {
  property: Property;
  title: string;
  indexLabel: string;
  viewLabel: string;
  isArabic: boolean;
  isCenter: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isCenter) {
      if (lensRef.current) {
        gsap.to(lensRef.current, { opacity: 0, scale: 0.7, duration: 0.2 });
      }
      if (frameRef.current) {
        gsap.to(frameRef.current, { rotateX: 0, rotateY: 0, duration: 0.35 });
      }
    }
  }, [isCenter]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isCenter) return;
    const el = frameRef.current;
    if (!el) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;

    gsap.to(el, {
      rotateY: nx * 5.5,
      rotateX: -ny * 4.2,
      transformPerspective: 1200,
      duration: 0.5,
      ease: "power3.out",
    });

    if (sheenRef.current) {
      sheenRef.current.style.setProperty("--gx", `${x}px`);
      sheenRef.current.style.setProperty("--gy", `${y}px`);
    }

    if (lensRef.current) {
      const clampedX = Math.max(46, Math.min(rect.width - 46, x));
      const clampedY = Math.max(46, Math.min(rect.height - 46, y));
      gsap.to(lensRef.current, {
        x: clampedX - 42,
        y: clampedY - 42,
        opacity: 1,
        scale: 1,
        duration: 0.3,
        ease: "power3.out",
      });
    }
  };

  const handleMouseLeave = () => {
    if (frameRef.current) {
      gsap.to(frameRef.current, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.65,
        ease: "power3.out",
      });
    }
    if (lensRef.current) {
      gsap.to(lensRef.current, {
        opacity: 0,
        scale: 0.7,
        duration: 0.25,
        ease: "power2.out",
      });
    }
  };

  return (
    <div
      ref={frameRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group/frame relative w-full aspect-[16/10] lg:aspect-auto lg:h-[50vh] lg:min-h-[290px] lg:max-h-[480px] overflow-hidden bg-espresso ring-1 ring-inset ring-espresso/10 will-change-transform"
      style={{ transformStyle: "preserve-3d" }}
    >
      <Link href={`/property/${property.id}`} className="block h-full w-full">
        <div className="museum-plate-img relative h-full w-full scale-[1.12] will-change-transform">
          <Image
            src={property.image}
            alt={title}
            fill
            sizes="(max-width: 1024px) 88vw, 66vw"
            className="object-cover saturate-[0.9] contrast-[1.04] brightness-[0.96] transition-transform duration-700 ease-out group-hover/frame:scale-[1.05]"
          />
        </div>

        {/* Unified warm architectural vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/45 via-transparent to-espresso/12" />

        {/* Subtle Architectural Stamp in Top-Start Corner */}
        <div className="pointer-events-none absolute start-5 top-5 flex items-center gap-2.5 text-travertine/90">
          <span className="font-editorial text-2xl sm:text-3xl leading-none drop-shadow">
            {indexLabel}
          </span>
          <span className="h-px w-6 bg-bronze-light/80" />
          <span className="font-mono text-[10px] tracking-[0.22em] text-sand/90 uppercase">
            {property.code}
          </span>
        </div>

        {/* Dynamic Burnished Bronze Sunlight Sheen Following Cursor */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/frame:opacity-100"
          style={
            {
              "--gx": "50%",
              "--gy": "50%",
              background:
                "radial-gradient(320px circle at var(--gx) var(--gy), rgba(201,166,126,0.28) 0%, rgba(245,241,234,0.06) 40%, transparent 72%)",
            } as React.CSSProperties
          }
        />

        {/* Floating Editorial Lens Cursor — only active on centered showpiece */}
        <div
          ref={lensRef}
          aria-hidden="true"
          style={{ opacity: 0, transform: "scale(0.7)" }}
          className="pointer-events-none hidden lg:flex absolute top-0 left-0 z-20 h-[84px] w-[84px] flex-col items-center justify-center rounded-full border border-bronze-light/75 bg-espresso/80 text-travertine backdrop-blur-md shadow-xl will-change-transform"
        >
          <ArchArrowUpRight className="h-4 w-4 text-bronze-light" />
          <span
            className={`mt-1 text-[9px] font-medium text-sand ${
              isArabic ? "tracking-normal text-[11px]" : "tracking-[0.2em] uppercase"
            }`}
          >
            {viewLabel}
          </span>
        </div>
      </Link>
    </div>
  );
}

export default function FeaturedProperties() {
  const { locale, isArabic, t } = useLanguage();
  const { currency, setCurrency, formatPrice } = useCurrency();
  const { favorites, isFavorite, isCompared, toggleFavorite, toggleCompare } =
    usePortfolio();

  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [activeSlide, setActiveSlide] = useState(1);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const filteredList = useMemo(() => {
    if (activeFilter === "saved") {
      return properties.filter((p) => favorites.includes(p.id));
    }
    if (activeFilter === "all") {
      return properties;
    }
    return properties.filter((p) => p.category === activeFilter);
  }, [activeFilter, favorites]);

  const totalCount = filteredList.length;

  // =========================================================================
  // MONUMENTAL 66vw CENTER-STAGE GALLERY + SERENE BUTTON-FREE SIDE PEEKS
  // =========================================================================
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!sectionRef.current || !trackRef.current || !stageRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const track = trackRef.current;
        const stage = stageRef.current;
        if (!track || !stage) return;

        const cards = gsap.utils.toArray<HTMLElement>(".focus-slide-card");
        if (cards.length === 0) return;

        gsap.set(track, { x: 0 });

        const getTravelDistance = () => {
          const first = cards[0];
          const last = cards[cards.length - 1];
          if (!first || !last || cards.length === 1) return 0;
          const firstCenter = first.offsetLeft + first.offsetWidth / 2;
          const lastCenter = last.offsetLeft + last.offsetWidth / 2;
          return Math.abs(lastCenter - firstCenter);
        };

        const applyFocusByProgress = (progress: number) => {
          const count = cards.length;
          const activeFloat = count > 1 ? progress * (count - 1) : 0;

          let closestIdx = 1;
          let minCardDist = Infinity;

          cards.forEach((card, idx) => {
            const cardDist = Math.abs(idx - activeFloat);
            if (cardDist < minCardDist) {
              minCardDist = cardDist;
              closestIdx = idx + 1;
            }

            const tFocus = Math.max(0, 1 - cardDist);
            const eased = tFocus * tFocus * (3 - 2 * tFocus);

            // Grand Center = 1.00, Calm Side Peeks = 0.78
            const scale = 0.78 + eased * 0.22;
            const opacity = 0.42 + eased * 0.58;
            const yOffset = (1 - eased) * 22;

            gsap.set(card, {
              scale,
              opacity,
              y: yOffset,
              zIndex: Math.round(eased * 10) + 1,
            });

            // Smoothly bloom the full architectural plinth details & buttons ONLY as card reaches center!
            const detailsEl = card.querySelector<HTMLElement>(".card-center-details");
            if (detailsEl) {
              const detailAlpha = Math.max(0, (eased - 0.35) / 0.65);
              gsap.set(detailsEl, {
                opacity: detailAlpha,
                y: (1 - detailAlpha) * 10,
                pointerEvents: detailAlpha > 0.6 ? "auto" : "none",
              });
            }
          });

          setActiveSlide(closestIdx);
        };

        applyFocusByProgress(0);

        const distance = getTravelDistance();
        if (distance <= 20) return;

        const scrollTween = gsap.to(track, {
          x: () => (isArabic ? getTravelDistance() : -getTravelDistance()),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${Math.max(getTravelDistance() * 1.12, 800)}`,
            pin: true,
            scrub: 0.85,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress})`;
              }
              applyFocusByProgress(self.progress);
            },
          },
        });

        const innerImages = gsap.utils.toArray<HTMLElement>(".museum-plate-img");
        innerImages.forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: isArabic ? 5 : -5 },
            {
              xPercent: isArabic ? -5 : 5,
              ease: "none",
              scrollTrigger: {
                trigger: img,
                containerAnimation: scrollTween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });
      });

      const refreshId = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      return () => {
        window.cancelAnimationFrame(refreshId);
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [activeFilter, locale, totalCount] },
  );

  const displayActive = Math.min(activeSlide, Math.max(totalCount, 1));

  return (
    <section
      id="collection"
      ref={sectionRef}
      aria-labelledby="featured-properties-heading"
      className="relative w-full bg-travertine text-espresso lg:h-[100svh] flex flex-col justify-between py-14 lg:py-0 lg:pt-[76px] lg:pb-5 overflow-hidden"
    >
      {/* ====================================================================
          TOP MINIMALIST ARCHITECTURAL HEADER
          ==================================================================== */}
      <div className="container mx-auto px-5 md:px-10 shrink-0">
        <div className="flex flex-col gap-2.5 border-b border-espresso/12 pb-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-baseline lg:gap-9">
            <h2
              id="featured-properties-heading"
              className="font-editorial text-3xl sm:text-[2.15rem] font-light text-espresso leading-none shrink-0"
            >
              {t.featured.heading}
            </h2>

            <div className="flex flex-wrap items-center gap-5">
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveFilter(tab.key);
                      setActiveSlide(1);
                    }}
                    className={`relative pb-1 text-xs font-medium transition-colors cursor-pointer ${
                      isArabic
                        ? "tracking-normal text-sm"
                        : "tracking-[0.18em] uppercase"
                    } ${
                      active
                        ? "text-espresso"
                        : "text-stone hover:text-espresso"
                    }`}
                  >
                    {isArabic ? tab.ar : tab.en}
                    <span
                      className={`absolute bottom-0 inset-x-0 h-px bg-bronze transition-transform duration-300 origin-left rtl:origin-right ${
                        active ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </button>
                );
              })}

              {favorites.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter("saved");
                    setActiveSlide(1);
                  }}
                  className={`relative inline-flex items-center gap-1.5 pb-1 text-xs font-medium transition-colors cursor-pointer ${
                    activeFilter === "saved"
                      ? "text-bronze"
                      : "text-stone hover:text-bronze"
                  }`}
                >
                  <ArchBookmarkIcon className="h-3.5 w-3.5" filled />
                  <span>
                    {isArabic
                      ? `المحفوظة (${favorites.length})`
                      : `Saved (${favorites.length})`}
                  </span>
                  <span
                    className={`absolute bottom-0 inset-x-0 h-px bg-bronze transition-transform duration-300 ${
                      activeFilter === "saved" ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-6">
            <div
              role="group"
              aria-label="Currency Selector"
              className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.16em]"
            >
              {CURRENCY_LIST.map((code: CurrencyCode, idx) => (
                <span key={code} className="inline-flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCurrency(code)}
                    aria-pressed={currency === code}
                    className={`transition-colors cursor-pointer ${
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

            <span
              dir="ltr"
              className="hidden lg:inline-block font-mono text-xs tracking-[0.2em] text-umber tabular-nums"
            >
              {String(displayActive).padStart(2, "0")} /{" "}
              {String(totalCount).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>

      {/* ====================================================================
          MONUMENTAL 66vw CENTER-STAGE HORIZONTAL GALLERY
          - Center Showpiece: 66vw (up to 960px) × 50vh photo + Warm Alabaster Plinth
          - Side Peeks: ~25% serene button-free architectural photography on each edge
          ==================================================================== */}
      <div
        ref={stageRef}
        className="relative my-3 lg:my-0 flex-1 flex items-center overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none scrollbar-hide"
      >
        {filteredList.length > 0 ? (
          <div
            ref={trackRef}
            className="flex items-center gap-5 sm:gap-7 lg:gap-2 px-5 md:px-10 lg:px-[calc(50vw-min(33vw,480px))] will-change-transform"
          >
            {filteredList.map((prop, idx) => {
              const title = prop.title[locale];
              const location = prop.location[locale];
              const description = prop.description[locale];
              const price = formatPrice(prop.priceAed, locale);
              const status = prop.status[locale];
              const favorited = isFavorite(prop.id);
              const compared = isCompared(prop.id);
              const isCenter = idx + 1 === displayActive;
              const indexLabel = String(idx + 1).padStart(2, "0");

              return (
                <article
                  key={prop.id}
                  className="focus-slide-card relative shrink-0 snap-center flex flex-col text-start w-[88vw] sm:w-[74vw] lg:w-[66vw] max-w-[960px] origin-center will-change-transform"
                >
                  {/* Grand 50vh Architectural Photo Frame */}
                  <InteractiveMuseumFrame
                    property={prop}
                    title={title}
                    indexLabel={indexLabel}
                    viewLabel={isArabic ? "استكشف" : "Explore"}
                    isArabic={isArabic}
                    isCenter={isCenter}
                  />

                  {/* Sculpted Warm Alabaster Architectural Plinth (Blooms cleanly at Center Stage!) */}
                  <div className="card-center-details relative border-x border-b border-espresso/10 bg-alabaster/90 px-5 sm:px-7 py-4 shadow-[0_24px_60px_-34px_rgba(22,20,18,0.22)]">
                    {/* Hairline Burnished Bronze Top Accent */}
                    <span className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-bronze/65 to-transparent" />

                    {/* Top Row: Location + Status/Yield | Guide Price */}
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-umber">
                          <span
                            className={
                              isArabic
                                ? "tracking-normal text-xs font-medium text-bronze"
                                : "tracking-[0.2em] uppercase font-medium text-bronze"
                            }
                          >
                            {location}
                          </span>
                          <span className="text-espresso/20">·</span>
                          <span className="text-stone">
                            {status} · ~{prop.estimatedYieldPct}%{" "}
                            {isArabic ? "عائد" : "Yield"}
                          </span>
                        </div>

                        <h3 className="font-editorial mt-1 text-2xl sm:text-[1.85rem] font-normal text-espresso leading-tight transition-colors hover:text-bronze-hover truncate">
                          <Link href={`/property/${prop.id}`}>{title}</Link>
                        </h3>
                      </div>

                      <span className="font-editorial text-2xl sm:text-[1.7rem] font-semibold text-espresso whitespace-nowrap tabular-nums">
                        {price}
                      </span>
                    </div>

                    {/* Concise 1-line Buyer Highlight */}
                    <p className="mt-1.5 line-clamp-1 text-xs sm:text-sm text-umber/85">
                      {description}
                    </p>

                    {/* Single Clean Bottom Line: Specs + Harmonized Pill CTAs */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-espresso/10 pt-3">
                      <div className="flex items-center gap-4 text-xs text-umber">
                        <span className="inline-flex items-center gap-1.5">
                          <ArchSuiteIcon className="h-4 w-4 text-bronze" />
                          <span>
                            {prop.beds} {t.featured.beds}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <ArchBathIcon className="h-4 w-4 text-bronze" />
                          <span>
                            {prop.baths} {t.featured.baths}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <ArchAreaIcon className="h-4 w-4 text-bronze" />
                          <span>
                            {prop.areaSqFt.toLocaleString()}{" "}
                            {t.featured.areaUnit}
                          </span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(prop.id)}
                          aria-label={isArabic ? "حفظ المسكن" : "Save residence"}
                          aria-pressed={favorited}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer ${
                            favorited
                              ? "border-bronze bg-bronze text-travertine"
                              : "border-espresso/15 bg-travertine text-espresso hover:border-bronze hover:text-bronze"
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
                          aria-pressed={compared}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer ${
                            compared
                              ? "border-espresso bg-espresso text-travertine"
                              : "border-espresso/15 bg-travertine text-espresso hover:border-bronze hover:text-bronze"
                          }`}
                        >
                          <ArchCompareIcon className="h-3.5 w-3.5" />
                        </button>

                        <Link
                          href={prop.tourUrl}
                          className={`group/tour inline-flex items-center gap-1.5 rounded-full border border-bronze/65 bg-travertine px-3.5 sm:px-4 py-1.5 text-[11px] font-medium text-espresso transition-all duration-300 hover:bg-bronze hover:border-bronze hover:text-travertine whitespace-nowrap ${
                            isArabic
                              ? "tracking-normal text-xs"
                              : "tracking-[0.14em] uppercase"
                          }`}
                        >
                          <Spatial360Icon className="h-3.5 w-3.5 text-bronze transition-colors group-hover/tour:text-travertine" />
                          <span>{t.featured.immersiveTour}</span>
                        </Link>

                        <Link
                          href={`/property/${prop.id}`}
                          className={`inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 sm:px-5 py-1.5 text-[11px] font-medium text-travertine transition-all duration-300 hover:bg-bronze whitespace-nowrap ${
                            isArabic
                              ? "tracking-normal text-xs"
                              : "tracking-[0.14em] uppercase"
                          }`}
                        >
                          <span>{t.featured.viewDetails}</span>
                          <ArchArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="container mx-auto px-5 py-16 text-center text-umber">
            {isArabic
              ? "لا توجد مساكن محفوظة في هذه الفئة حالياً."
              : "No residences in this selection yet."}
          </div>
        )}
      </div>

      {/* ====================================================================
          BOTTOM RAZOR-THIN BURNISHED BRONZE GALLERY PROGRESS LINE
          ==================================================================== */}
      <div className="container mx-auto px-5 md:px-10 shrink-0">
        <div className="hidden lg:flex items-center gap-6">
          <span
            className={`text-[10px] text-stone shrink-0 ${
              isArabic ? "tracking-normal text-xs" : "tracking-[0.24em] uppercase"
            }`}
          >
            {isArabic ? "مرّر للتنقل بين المساكن" : "Scroll to Explore Residences"}
          </span>

          <div className="relative h-px flex-1 bg-espresso/15 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left rtl:origin-right bg-bronze will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
