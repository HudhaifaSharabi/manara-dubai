"use client";

import { useRef, type MouseEvent } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArchArrowUp,
  ArchArrowUpRight,
  Spatial360Icon,
  ArchPinIcon,
  ArchMailIcon,
  ArchConciergeLineIcon,
  ArchClockIcon,
} from "../ui/ArchitecturalIcons";
import { useLanguage } from "../../context/LanguageContext";
import { useSmoothScroll } from "../providers/SmoothScrollProvider";
import ManaraLogo, { BurjAlArabLetterA } from "../brand/ManaraLogo";
import Magnetic from "../ui/Magnetic";

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const { t, isArabic, locale } = useLanguage();
  const { scrollToTop } = useSmoothScroll();

  const footerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const ctx = gsap.context(() => {
        // 1. Curtain Parallax Unveil (smooth vertical depth without ever clipping top headline)
        gsap.fromTo(
          innerRef.current,
          { y: -64 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: footerRef.current,
              start: "top bottom",
              end: "top 30%",
              scrub: 1,
            },
          },
        );

        // 2. Scroll-Scrubbed Architectural Dubai Enclave Marquee
        gsap.fromTo(
          marqueeTrackRef.current,
          { xPercent: isArabic ? -12 : 4 },
          {
            xPercent: isArabic ? 8 : -16,
            ease: "none",
            scrollTrigger: {
              trigger: footerRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          },
        );

        // 3. Opposing Parallax Split Headline Lines
        gsap.fromTo(
          ".footer-headline-line-1",
          { x: isArabic ? 36 : -36, opacity: 0.25 },
          {
            x: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".footer-headline-wrap",
              start: "top 92%",
              end: "top 48%",
              scrub: 0.9,
            },
          },
        );

        gsap.fromTo(
          ".footer-headline-line-2",
          { x: isArabic ? -36 : 36, opacity: 0.25 },
          {
            x: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".footer-headline-wrap",
              start: "top 92%",
              end: "top 48%",
              scrub: 0.9,
            },
          },
        );

        // 4. Scroll-Driven Rotation on the 360° Orbital Ring
        gsap.to(".footer-orb-ring", {
          rotation: 160,
          ease: "none",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 1,
          },
        });

        // 5. Living Cascading Columns (re-plays smoothly when scrolling in/out)
        gsap.fromTo(
          ".footer-col-reveal",
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".footer-grid",
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          },
        );

        // 6. Scroll-Scrubbed Living Monumental Wordmark (rises & breathes open with scroll)
        gsap.fromTo(
          ".footer-letter",
          { yPercent: 72, opacity: 0.08, scale: 0.94 },
          {
            yPercent: 0,
            opacity: 1,
            scale: 1,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: {
              trigger: wordmarkRef.current,
              start: "top 98%",
              end: "bottom 88%",
              scrub: 1,
            },
          },
        );
      }, footerRef);

      return () => ctx.revert();
    },
    { scope: footerRef, dependencies: [locale] },
  );

  // Interactive Burnished Bronze Spotlight Tracking
  const handleWordmarkMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = wordmarkRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  const navLinks = [
    { label: t.nav.home, href: "/#residences" },
    { label: t.nav.collection, href: "/#collection" },
    { label: t.nav.advisory, href: "/#philosophy" },
    {
      label: t.nav.spatial,
      href: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
    },
  ];

  const marqueeItems = isArabic
    ? [
        "نخلة جميرا",
        "داون تاون دبي",
        "إيميريتس هيلز",
        "جزيرة جميرا باي",
        "مركز دبي المالي",
        "دبي هيلز إستيت",
        "تجربة مكانية 360°",
      ]
    : [
        "PALM JUMEIRAH",
        "DOWNTOWN DUBAI",
        "EMIRATES HILLS",
        "JUMEIRAH BAY ISLAND",
        "DIFC GATE DISTRICT",
        "DUBAI HILLS GROVE",
        "360° SPATIAL IMMERSION",
      ];

  const renderMonumentalWordmark = (
    primaryHex: string,
    animateLetters: boolean,
  ) => {
    const letterClass = animateLetters
      ? "footer-letter inline-block will-change-transform"
      : "inline-block";

    return (
      <span
        dir="ltr"
        className="inline-flex items-baseline justify-center tracking-[0.04em]"
        style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
      >
        <span className={letterClass}>M</span>
        <span className={letterClass}>
          <BurjAlArabLetterA
            color={primaryHex}
            className="inline-block h-[1.16em] w-auto align-baseline -mx-[0.05em] translate-y-[0.02em]"
          />
        </span>
        <span className={letterClass}>N</span>
        <span className={letterClass}>A</span>
        <span className={letterClass}>R</span>
        <span className={letterClass}>A</span>
      </span>
    );
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative z-0 bg-espresso text-travertine/80 overflow-hidden"
    >
      {/* Warm Bronze Ambient Architecture Glow */}
      <div className="pointer-events-none absolute -top-36 start-1/3 h-96 w-96 rounded-full bg-bronze/10 blur-[150px]" />
      <div className="pointer-events-none absolute bottom-0 end-1/4 h-72 w-72 rounded-full bg-bronze/8 blur-[120px]" />

      {/* ================================================================
          ACT 0: SCROLL-SCRUBBED KINETIC DUBAI ENCLAVES RIBBON
          ================================================================ */}
      <div className="relative border-b border-travertine/10 py-4 overflow-hidden">
        <div
          ref={marqueeTrackRef}
          className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
        >
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <div key={`${item}-${idx}`} className="inline-flex items-center gap-8">
              <span
                className={`text-xs font-medium text-travertine/45 ${
                  isArabic ? "tracking-normal text-sm" : "tracking-[0.28em] uppercase"
                }`}
              >
                {item}
              </span>
              <span className="h-1 w-1 rounded-full bg-bronze/75" />
            </div>
          ))}
        </div>
      </div>

      <div ref={innerRef} className="container mx-auto px-5 md:px-8 pt-16 md:pt-20 pb-8 will-change-transform">
        {/* ================================================================
            ACT 1: PARALLAX CONCIERGE INVITATION + SCROLL-ROTATING 360° ORB
            ================================================================ */}
        <div className="footer-headline-wrap flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between pb-14 border-b border-travertine/12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-3 text-xs text-bronze-light">
              <span className="h-px w-8 bg-bronze" />
              <span
                className={
                  isArabic
                    ? "tracking-normal text-sm font-medium"
                    : "tracking-[0.26em] uppercase font-medium"
                }
              >
                {t.footer.eyebrow}
              </span>
            </div>

            <h2
              className={`font-editorial mt-5 font-light text-travertine ${
                isArabic
                  ? "text-4xl sm:text-5xl md:text-6xl leading-[1.25]"
                  : "text-4xl sm:text-6xl md:text-7xl leading-[1.03]"
              }`}
            >
              <span className="footer-headline-line-1 block will-change-transform">
                {t.footer.ctaHeadlineLead}{" "}
                <span className="italic text-sand">
                  {t.footer.ctaHeadlineItalic}
                </span>
              </span>
              <span className="footer-headline-line-2 block will-change-transform">
                {t.footer.ctaHeadlineTail}
              </span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-travertine/60">
              {t.footer.description}
            </p>
          </div>

          {/* Magnetic Circular Orbital CTA */}
          <div className="flex items-center gap-6 shrink-0">
            <Magnetic strength={0.35}>
              <Link
                href="http://localhost:3002/realViewWeb/FAC-00005/PLA-00044"
                className="group relative flex h-36 w-36 md:h-40 md:w-40 flex-col items-center justify-center rounded-full border border-bronze/55 bg-espresso-soft/75 text-center transition-all duration-500 hover:border-bronze hover:bg-bronze shadow-[0_24px_60px_-20px_rgba(166,124,82,0.45)]"
              >
                {/* Scroll-Driven Precision 360° Orbital Ring */}
                <svg
                  className="footer-orb-ring pointer-events-none absolute -inset-2.5 h-[calc(100%+20px)] w-[calc(100%+20px)] will-change-transform"
                  viewBox="0 0 180 180"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="90"
                    cy="90"
                    r="86"
                    stroke="#A67C52"
                    strokeWidth="0.95"
                    strokeDasharray="4 8"
                    strokeOpacity="0.7"
                  />
                  <circle cx="90" cy="4" r="2.2" fill="#C9A67E" />
                </svg>

                <Spatial360Icon className="h-5 w-5 text-bronze-light transition-all duration-500 group-hover:rotate-90 group-hover:text-travertine" />
                <span
                  className={`mt-2 text-[10px] text-travertine/70 group-hover:text-travertine ${
                    isArabic
                      ? "tracking-normal text-xs"
                      : "tracking-[0.22em] uppercase"
                  }`}
                >
                  {t.footer.ctaOrbTop}
                </span>
                <span className="font-editorial mt-0.5 text-lg text-sand group-hover:text-travertine">
                  {t.footer.ctaOrbBottom}
                </span>
              </Link>
            </Magnetic>
          </div>
        </div>

        {/* ================================================================
            ACT 2: CASCADING ARCHITECTURAL GRID
            ================================================================ */}
        <div className="footer-grid grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-12 border-b border-travertine/12">
          {/* Column 1: Typographic Brand + Architectural Coordinates */}
          <div className="footer-col-reveal lg:col-span-4 flex flex-col items-start gap-5">
            <ManaraLogo variant="light" />

            <p className="max-w-xs text-xs leading-relaxed text-travertine/50">
              {t.footer.address}
            </p>

            <span
              dir="ltr"
              className="inline-flex items-center gap-2.5 text-[11px] tracking-[0.22em] text-bronze-light/80 uppercase"
            >
              <span className="h-px w-6 bg-bronze/70" />
              {t.footer.coordinates}
            </span>
          </div>

          {/* Column 2: Index Navigation */}
          <div className="footer-col-reveal lg:col-span-2">
            <h3
              className={`text-xs font-semibold text-bronze-light ${
                isArabic
                  ? "tracking-normal text-sm"
                  : "tracking-[0.22em] uppercase"
              }`}
            >
              {t.footer.navigationTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-travertine/70">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-travertine"
                  >
                    <span>{item.label}</span>
                    <ArchArrowUpRight className="h-3.5 w-3.5 text-bronze opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Private Advisory */}
          <div className="footer-col-reveal lg:col-span-3">
            <h3
              className={`text-xs font-semibold text-bronze-light ${
                isArabic
                  ? "tracking-normal text-sm"
                  : "tracking-[0.22em] uppercase"
              }`}
            >
              {t.footer.servicesTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-travertine/65">
              {t.footer.services.map((service) => (
                <li key={service} className="leading-snug">
                  {service}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Direct DIFC Concierge + Back to Zenith */}
          <div className="footer-col-reveal lg:col-span-3 flex flex-col justify-between gap-6">
            <div>
              <h3
                className={`text-xs font-semibold text-bronze-light ${
                  isArabic
                    ? "tracking-normal text-sm"
                    : "tracking-[0.22em] uppercase"
                }`}
              >
                {t.footer.contactTitle}
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-travertine/70">
                <li className="flex items-start gap-2.5">
                  <ArchPinIcon className="h-4 w-4 text-bronze shrink-0 mt-0.5" />
                  <span>{t.footer.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <ArchMailIcon className="h-4 w-4 text-bronze shrink-0" />
                  <a
                    href={`mailto:${t.footer.email}`}
                    className="hover:text-travertine transition-colors"
                  >
                    {t.footer.email}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <ArchConciergeLineIcon className="h-4 w-4 text-bronze shrink-0" />
                  <span dir="ltr">{t.footer.phone}</span>
                </li>
                <li className="flex items-start gap-2.5 text-travertine/45">
                  <ArchClockIcon className="h-4 w-4 text-bronze/70 shrink-0 mt-0.5" />
                  <span>{t.footer.hours}</span>
                </li>
              </ul>
            </div>

            <div className="pt-1">
              <Magnetic strength={0.25}>
                <button
                  type="button"
                  onClick={scrollToTop}
                  className={`group inline-flex items-center gap-2.5 rounded-full border border-travertine/20 bg-espresso-soft/60 px-5 py-2.5 text-xs font-medium text-travertine/85 transition-all duration-300 hover:border-bronze hover:bg-bronze hover:text-travertine cursor-pointer ${
                    isArabic ? "tracking-normal" : "tracking-[0.16em] uppercase"
                  }`}
                >
                  <span>{t.footer.backToTop}</span>
                  <ArchArrowUp className="h-3.5 w-3.5 text-bronze-light transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:text-travertine" />
                </button>
              </Magnetic>
            </div>
          </div>
        </div>

        {/* ================================================================
            ACT 3: LIVING SCROLL-SCRUBBED MONUMENTAL WORDMARK + BURJ SPIRE
            ================================================================ */}
        <div
          ref={wordmarkRef}
          onMouseMove={handleWordmarkMove}
          className="group relative my-6 md:my-8 select-none overflow-hidden py-3 text-center"
          style={
            {
              "--spot-x": "50%",
              "--spot-y": "50%",
            } as React.CSSProperties
          }
        >
          {/* Base Scroll-Animated Sculptural Wordmark */}
          <div
            aria-label="MANARA"
            className="font-light text-travertine/18 text-[16vw] md:text-[14vw] leading-[0.88]"
          >
            {renderMonumentalWordmark("rgba(245, 241, 234, 0.24)", true)}
          </div>

          {/* Interactive Burnished Bronze Cursor Spotlight Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 py-3 font-light text-bronze-light opacity-0 transition-opacity duration-500 group-hover:opacity-100 text-[16vw] md:text-[14vw] leading-[0.88]"
            style={{
              maskImage:
                "radial-gradient(260px circle at var(--spot-x) var(--spot-y), black 0%, transparent 72%)",
              WebkitMaskImage:
                "radial-gradient(260px circle at var(--spot-x) var(--spot-y), black 0%, transparent 72%)",
            }}
          >
            {renderMonumentalWordmark("#C9A67E", false)}
          </div>
        </div>

        {/* ================================================================
            ACT 4: LEGAL BASELINE
            ================================================================ */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-travertine/10 pt-6 text-xs text-travertine/45">
          <p>{t.brand.copyright}</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="#" className="transition-colors hover:text-travertine">
              {t.footer.privacy}
            </Link>
            <Link href="#" className="transition-colors hover:text-travertine">
              {t.footer.terms}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
