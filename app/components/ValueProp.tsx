"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLanguage } from "../context/LanguageContext";

gsap.registerPlugin(ScrollTrigger);

type MarketMetric = {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix: string;
  labelEn: string;
  labelAr: string;
};

const MARKET_METRICS: MarketMetric[] = [
  {
    target: 4.8,
    decimals: 1,
    prefix: "AED ",
    suffix: "B+",
    labelEn: "Properties Listed & Sold",
    labelAr: "قيمة العقارات المختارة",
  },
  {
    target: 8.4,
    decimals: 1,
    suffix: "%",
    labelEn: "Average Annual Rental Return",
    labelAr: "متوسط العائد الإيجاري السنوي",
  },
  {
    target: 100,
    decimals: 0,
    suffix: "%",
    labelEn: "Verified with 360° Tours",
    labelAr: "عقارات بجولات 360° حقيقية",
  },
  {
    target: 9,
    decimals: 0,
    prefix: "0",
    suffix: "",
    labelEn: "Prime Dubai Communities",
    labelAr: "أرقى أحياء دبي السكنية",
  },
];

const PILLARS = [
  {
    numeral: "01",
    title: { en: "Handpicked Dubai Homes", ar: "منازل مختارة بعناية في دبي" },
    body: {
      en: "Every villa and penthouse is verified in person — located only in Dubai's most desirable waterfront and residential neighborhoods.",
      ar: "كل فيلا وشقة فاخرة نعرضها تم فحصها على أرض الواقع، وتقع في أفضل الأحياء السكنية والواجهات البحرية في دبي.",
    },
  },
  {
    numeral: "02",
    title: { en: "Real 360° Walkthroughs", ar: "جولات 360° حقيقية من شاشتك" },
    body: {
      en: "Move through every room, check the actual view, and inspect the finishes in full detail before you book an in-person visit.",
      ar: "تجوّل داخل كل غرفة، شاهد الإطلالة الحقيقية، وتفحّص التشطيبات بوضوح كامل من مكانك قبل أن تحجز زيارتك.",
    },
  },
  {
    numeral: "03",
    title: { en: "Personal Guidance in Dubai", ar: "مرافقة خاصة حتى استلام المفتاح" },
    body: {
      en: "One dedicated advisor guides you from your first question to viewing, paperwork, and handover — whether you live in Dubai or abroad.",
      ar: "مستشار عقاري واحد يرافقك خطوة بخطوة من أول استفسار وحتى المعاينة وإتمام الإجراءات، سواء كنت داخل دبي أو خارجها.",
    },
  },
];

function InlineArchitecturalWindow({
  src,
  alt,
  caption,
  href,
}: {
  src: string;
  alt: string;
  caption: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      aria-label={caption}
      className="inline-arch-window group relative mx-2 sm:mx-3 inline-flex h-[0.76em] w-[1.85em] align-middle -translate-y-[0.06em] overflow-hidden rounded-full border border-bronze/45 bg-espresso shadow-[0_10px_28px_-10px_rgba(22,20,18,0.45)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:w-[2.25em] hover:border-bronze"
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="180px"
        className="object-cover scale-105 brightness-[0.9] transition-transform duration-700 ease-out group-hover:scale-115 group-hover:brightness-100"
      />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/45 via-transparent to-transparent transition-opacity duration-300 group-hover:opacity-20" />
    </Link>
  );
}

export default function ValueProp() {
  const { isArabic, locale } = useLanguage();
  const containerRef = useRef<HTMLElement>(null);
  const metricRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const ctx = gsap.context(() => {
        // 1. Live SVG Architectural Blueprint Lines tied to Scroll
        const paths = gsap.utils.toArray<SVGGeometryElement>(".blueprint-path");
        paths.forEach((path) => {
          const length = path.getTotalLength();
          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
          gsap.to(path, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 85%",
              end: "center 45%",
              scrub: 1.1,
            },
          });
        });

        // 2. Smooth Scroll Illumination for Clear Buyer-First Statement
        gsap.fromTo(
          ".manifesto-phrase",
          { opacity: 0.22, y: 14 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".manifesto-stage",
              start: "top 82%",
              end: "top 34%",
              scrub: 0.8,
            },
          },
        );

        // 3. Inline Architectural Windows Reveal
        gsap.fromTo(
          ".inline-arch-window",
          {
            scale: 0.65,
            opacity: 0,
            clipPath: "inset(0% 35% 0% 35% round 999px)",
          },
          {
            scale: 1,
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0% round 999px)",
            duration: 0.85,
            stagger: 0.14,
            ease: "power3.out",
            clearProps: "clipPath,transform",
            scrollTrigger: {
              trigger: ".manifesto-stage",
              start: "top 74%",
              once: true,
            },
          },
        );

        // 4. Three Clear Pillars Staggered Rise
        gsap.fromTo(
          ".philosophy-pillar",
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".pillars-grid",
              start: "top 84%",
              once: true,
            },
          },
        );

        // 5. Quiet Market Counter Strip
        gsap.fromTo(
          ".metric-cell",
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".metrics-strip",
              start: "top 88%",
              once: true,
              onEnter: () => {
                MARKET_METRICS.forEach((metric, idx) => {
                  const el = metricRefs.current[idx];
                  if (!el) return;
                  const counter = { val: 0 };
                  gsap.to(counter, {
                    val: metric.target,
                    duration: 1.2,
                    ease: "power2.out",
                    onUpdate: () => {
                      const num = metric.decimals
                        ? counter.val.toFixed(metric.decimals)
                        : Math.round(counter.val).toString();
                      el.textContent = `${metric.prefix ?? ""}${num}${metric.suffix}`;
                    },
                  });
                });
              },
            },
          },
        );
      }, containerRef);

      return () => ctx.revert();
    },
    { scope: containerRef, dependencies: [locale] },
  );

  return (
    <section
      id="philosophy"
      ref={containerRef}
      className="relative w-full overflow-hidden bg-travertine travertine-grain pt-28 pb-20 md:pt-36 md:pb-28 text-espresso"
    >
      {/* LAYER 1 — LIVE ARCHITECTURAL BLUEPRINT DRAFTING CANVAS */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 860"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      >
        <circle
          cx="720"
          cy="340"
          r="310"
          stroke="rgba(22, 20, 18, 0.065)"
          strokeWidth="1"
          className="blueprint-path"
        />
        <circle
          cx="720"
          cy="340"
          r="490"
          stroke="rgba(166, 124, 82, 0.14)"
          strokeWidth="1"
          className="blueprint-path"
        />
        <line
          x1="720"
          y1="0"
          x2="720"
          y2="860"
          stroke="rgba(22, 20, 18, 0.05)"
          strokeWidth="1"
          className="blueprint-path"
        />
        <line
          x1="0"
          y1="340"
          x2="1440"
          y2="340"
          stroke="rgba(166, 124, 82, 0.16)"
          strokeWidth="1"
          className="blueprint-path"
        />
        <line
          x1="120"
          y1="680"
          x2="1320"
          y2="40"
          stroke="rgba(22, 20, 18, 0.04)"
          strokeWidth="1"
          className="blueprint-path"
        />
      </svg>

      <div className="container relative z-10 mx-auto px-5 md:px-8">
        {/* Clean Centered Section Eyebrow (No Technical Coordinates) */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-3">
            <span className="h-px w-8 bg-bronze" />
            <span
              className={`text-xs font-semibold text-bronze ${
                isArabic
                  ? "tracking-normal text-sm"
                  : "tracking-[0.26em] uppercase"
              }`}
            >
              {isArabic ? "لماذا منارة" : "OUR PHILOSOPHY"}
            </span>
            <span className="h-px w-8 bg-bronze" />
          </div>
        </div>

        {/* LAYER 2 — CLEAR, DIRECT, BUYER-FIRST STATEMENT WITH INLINE WINDOWS */}
        <div className="manifesto-stage mx-auto mt-10 md:mt-12 max-w-5xl text-center">
          {isArabic ? (
            <h2 className="font-editorial text-3xl sm:text-5xl md:text-6xl lg:text-[4.15rem] font-normal leading-[1.45] text-espresso">
              <span className="manifesto-phrase inline">
                اختر منزلك في دبي{" "}
              </span>
              <span className="manifesto-phrase inline italic text-bronze-hover">
                بوضوح تام
              </span>
              <InlineArchitecturalWindow
                src="/featured-properties/ai-generated-modern-styled-entryway.jpg"
                alt="قصر المنارة في إيميريتس هيلز"
                caption="قصر المنارة · إيميريتس هيلز"
                href="/property/1"
              />
              <span className="manifesto-phrase inline">تجوّل داخل كل غرفة </span>
              <span className="manifesto-phrase inline italic text-bronze-hover">
                بتقنية 360°
              </span>
              <InlineArchitecturalWindow
                src="/featured-properties/3d-room-interior-with-classic-design-furniture.jpg"
                alt="بنتهاوس داون تاون دبي"
                caption="بنتهاوس أفق برج خليفة · داون تاون"
                href="/property/2"
              />
              <span className="manifesto-phrase inline">واشترِ </span>
              <span className="manifesto-phrase inline italic text-bronze-hover">
                بثقة كاملة.
              </span>
              <InlineArchitecturalWindow
                src="/featured-properties/2.jpg"
                alt="فيلا دبي هيلز"
                caption="فيلا الحجر الجيري · دبي هيلز"
                href="/property/3"
              />
            </h2>
          ) : (
            <h2 className="font-editorial text-3xl sm:text-5xl md:text-6xl lg:text-[4.45rem] font-light leading-[1.2] tracking-[-0.01em] text-espresso">
              <span className="manifesto-phrase inline">
                Choose your Dubai home{" "}
              </span>
              <span className="manifesto-phrase inline italic text-bronze-hover">
                without guessing
              </span>
              <InlineArchitecturalWindow
                src="/featured-properties/ai-generated-modern-styled-entryway.jpg"
                alt="Qasr Al-Manara in Emirates Hills"
                caption="Qasr Al-Manara · Emirates Hills"
                href="/property/1"
              />
              <span className="manifesto-phrase inline">. Tour every room in </span>
              <span className="manifesto-phrase inline italic text-bronze-hover">
                real 360°
              </span>
              <InlineArchitecturalWindow
                src="/featured-properties/3d-room-interior-with-classic-design-furniture.jpg"
                alt="Burj Horizon Penthouse in Downtown Dubai"
                caption="Burj Horizon · Downtown Dubai"
                href="/property/2"
              />
              <span className="manifesto-phrase inline">, and buy with </span>
              <span className="manifesto-phrase inline italic text-bronze-hover">
                complete confidence.
              </span>
              <InlineArchitecturalWindow
                src="/featured-properties/2.jpg"
                alt="Hills View Villa in Dubai Hills"
                caption="Hills View Villa · Dubai Hills"
                href="/property/3"
              />
            </h2>
          )}

          <p className="mx-auto mt-8 max-w-2xl text-sm sm:text-base leading-relaxed text-umber">
            {isArabic
              ? "سواء كنت داخل دبي أو تستثمر من خارجها، نتيح لك استكشاف كل فيلا وشقة فاخرة وكأنك بداخلها فعلياً — بأسعار واضحة وتفاصيل حقيقية، مع حجز معاينة خاصة متى شئت."
              : "Whether you are in Dubai or investing from abroad, MANARA lets you walk through every villa and penthouse online as if you were standing inside — with clear pricing, honest details, and private viewings on your schedule."}
          </p>
        </div>

        {/* LAYER 3 — THREE CLEAR BUYER PROMISES (01 · 02 · 03) */}
        <div className="pillars-grid mt-20 md:mt-24 grid gap-8 md:grid-cols-3 border-t border-espresso/12 pt-12">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.numeral}
              className="philosophy-pillar group relative text-start pt-5"
            >
              <span className="absolute top-0 inset-x-0 h-px bg-espresso/10">
                <span className="block h-full w-full origin-left rtl:origin-right scale-x-0 bg-bronze transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
              </span>

              <div className="flex items-baseline gap-3.5">
                <span className="font-mono text-xs text-bronze">
                  {pillar.numeral}
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-normal text-espresso">
                  {pillar.title[locale]}
                </h3>
              </div>

              <p className="mt-3.5 text-sm leading-relaxed text-umber">
                {pillar.body[locale]}
              </p>
            </div>
          ))}
        </div>

        {/* LAYER 4 — CLEAR DUBAI MARKET NUMBERS */}
        <div className="metrics-strip mt-16 md:mt-20 grid grid-cols-2 lg:grid-cols-4 border-y border-espresso/12 divide-y lg:divide-y-0 divide-espresso/10">
          {MARKET_METRICS.map((metric, idx) => (
            <div
              key={metric.labelEn}
              className="metric-cell flex flex-col items-center justify-center px-4 py-8 text-center lg:border-e lg:last:border-e-0 border-espresso/10"
            >
              <span
                ref={(el) => {
                  metricRefs.current[idx] = el;
                }}
                dir="ltr"
                className="font-editorial text-3xl sm:text-4xl md:text-5xl font-normal text-espresso tabular-nums"
              >
                {`${metric.prefix ?? ""}${
                  metric.decimals
                    ? metric.target.toFixed(metric.decimals)
                    : metric.target
                }${metric.suffix}`}
              </span>
              <span
                className={`mt-2.5 text-[11px] font-medium text-umber ${
                  isArabic
                    ? "tracking-normal text-xs"
                    : "tracking-[0.16em] uppercase"
                }`}
              >
                {isArabic ? metric.labelAr : metric.labelEn}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
