"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  LanguageMeridianIcon,
  Spatial360Icon,
  ArchArrowUpRight,
  ArchPinIcon,
  ArchConciergeLineIcon,
  ArchMailIcon,
} from "../ui/ArchitecturalIcons";
import { useLanguage } from "../../context/LanguageContext";
import { useSmoothScroll } from "../providers/SmoothScrollProvider";
import ManaraLogo from "../brand/ManaraLogo";
import Magnetic from "../ui/Magnetic";
import { featuredProperties } from "../../data/properties";

type NavbarProps = {
  initialSurface?: "dark" | "light";
};

function KineticNavLink({
  href,
  label,
  isLightBar,
  isArabic,
  onClick,
}: {
  href: string;
  label: string;
  isLightBar: boolean;
  isArabic: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group relative inline-flex shrink-0 whitespace-nowrap overflow-hidden font-medium leading-5 ${
        isArabic
          ? "h-6 leading-6 tracking-normal text-sm"
          : "h-5 tracking-[0.18em] uppercase text-[11px]"
      }`}
    >
      <span
        className={`block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full ${
          isLightBar ? "text-espresso/80" : "text-travertine/85"
        }`}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 block translate-y-full text-bronze transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      >
        {label}
      </span>
    </Link>
  );
}

export default function Navbar({ initialSurface = "dark" }: NavbarProps) {
  const { t, toggleLocale, isArabic, locale } = useLanguage();
  const { stop, start } = useSmoothScroll();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePreview, setActivePreview] = useState(0);
  const [navVisible, setNavVisible] = useState(initialSurface === "light");

  const progressBarRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Sync Navbar quiet arrival with Hero Aperture Opening (with 2.2s safety guarantee)
  useEffect(() => {
    if (initialSurface === "light") return;

    const reveal = () => setNavVisible(true);
    window.addEventListener("manara:hero-revealed", reveal);
    const fallbackTimer = window.setTimeout(reveal, 2200);

    return () => {
      window.removeEventListener("manara:hero-revealed", reveal);
      window.clearTimeout(fallbackTimer);
    };
  }, [initialSurface]);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 48);

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(Math.max(y / docHeight, 0), 1) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    if (menuOpen) {
      stop();
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    } else {
      start();
      document.body.style.overflow = "";
    }

    return () => {
      start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, stop, start]);

  useGSAP(
    () => {
      const drawer = drawerRef.current;
      if (!drawer) return;

      if (menuOpen) {
        const tl = gsap.timeline();
        tl.set(drawer, { display: "flex" })
          .fromTo(
            drawer,
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.78,
              ease: "power4.inOut",
            },
          )
          .fromTo(
            ".atelier-item",
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.065,
              ease: "power4.out",
            },
            "-=0.38",
          )
          .fromTo(
            ".atelier-fade",
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.06,
              ease: "power3.out",
            },
            "-=0.45",
          );
      } else {
        gsap.to(drawer, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.55,
          ease: "power4.inOut",
          onComplete: () => {
            gsap.set(drawer, { display: "none" });
          },
        });
      }
    },
    { scope: drawerRef, dependencies: [menuOpen] },
  );

  const isLightBar = !menuOpen && (scrolled || initialSurface === "light");

  const desktopNavItems = [
    { label: t.nav.home, href: "/#residences" },
    { label: t.nav.collection, href: "/#collection" },
    { label: t.nav.advisory, href: "/#philosophy" },
    { label: t.nav.contact, href: "/#contact" },
  ];

  const atelierItems = [
    {
      index: "01",
      label: t.nav.home,
      href: "/#residences",
      propertyIdx: 0,
    },
    {
      index: "02",
      label: t.nav.collection,
      href: "/#collection",
      propertyIdx: 1,
    },
    {
      index: "03",
      label: t.nav.advisory,
      href: "/#philosophy",
      propertyIdx: 2,
    },
    {
      index: "04",
      label: t.nav.spatial,
      href: "http://localhost:3002/realViewWeb/FAC-00005/PLA-00044",
      propertyIdx: 3,
    },
    {
      index: "05",
      label: t.nav.contact,
      href: "/#contact",
      propertyIdx: 4,
    },
  ];

  const previewProperty =
    featuredProperties[activePreview] ?? featuredProperties[0];

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled && !menuOpen ? "px-3 sm:px-6 pt-3.5" : "px-0 pt-0"
        } ${
          navVisible || scrolled || menuOpen
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
      >
        <div
          className={`relative mx-auto overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            menuOpen
              ? "max-w-none bg-transparent border-b border-travertine/10 py-5 px-5 md:px-10"
              : scrolled
                ? "max-w-6xl rounded-full bg-travertine/90 backdrop-blur-2xl border border-espresso/12 shadow-[0_24px_60px_-24px_rgba(22,20,18,0.28)] py-2.5 px-5 md:px-7"
                : initialSurface === "light"
                  ? "max-w-none bg-travertine/85 backdrop-blur-xl border-b border-espresso/10 py-4 px-5 md:px-10"
                  : "max-w-none bg-gradient-to-b from-espresso/60 via-espresso/20 to-transparent border-b border-travertine/12 py-5 px-5 md:px-10"
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            {/* Start: Pure Typographic Architectural Wordmark */}
            <Link
              href="/"
              aria-label={t.brand.name}
              onClick={() => setMenuOpen(false)}
              className="group shrink-0"
            >
              <ManaraLogo
                variant={isLightBar ? "dark" : "light"}
                size={scrolled && !menuOpen ? "sm" : "md"}
                showTagline={!scrolled || menuOpen}
                className="transition-opacity duration-300 group-hover:opacity-85"
              />
            </Link>

            {/* Center: Single-Line Kinetic Dual-Roll Navigation */}
            {!menuOpen && (
              <nav
                aria-label="Primary"
                className="hidden lg:flex items-center gap-6 xl:gap-8 shrink-0"
              >
                {desktopNavItems.map((item) => (
                  <KineticNavLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    isLightBar={isLightBar}
                    isArabic={isArabic}
                  />
                ))}
              </nav>
            )}

            {/* End: Magnetic Lang Switcher + Magnetic 360° CTA + Atelier Menu Trigger */}
            <div className="flex items-center gap-2 md:gap-2.5 shrink-0">
              <Magnetic strength={0.22}>
                <button
                  type="button"
                  onClick={toggleLocale}
                  aria-label="Switch Language"
                  className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-300 cursor-pointer ${
                    isLightBar
                      ? "border-espresso/18 text-espresso hover:border-bronze hover:text-bronze"
                      : "border-travertine/25 text-travertine hover:border-bronze-light hover:text-bronze-light"
                  }`}
                >
                  <LanguageMeridianIcon className="h-4 w-4 text-bronze shrink-0" />
                  <span
                    className={
                      isArabic ? "tracking-[0.14em]" : "tracking-normal"
                    }
                  >
                    {t.nav.switchLang}
                  </span>
                </button>
              </Magnetic>

              {!menuOpen && (
                <Magnetic strength={0.24} className="hidden md:inline-flex">
                  <Link
                    href="http://localhost:3002/realViewWeb/FAC-00005/PLA-00044"
                    className={`group inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all duration-300 ${
                      isArabic
                        ? "tracking-normal"
                        : "tracking-[0.14em] uppercase"
                    } ${
                      isLightBar
                        ? "bg-espresso text-travertine hover:bg-bronze"
                        : "bg-bronze text-travertine hover:bg-bronze-hover shadow-[0_12px_30px_-10px_rgba(166,124,82,0.65)]"
                    }`}
                  >
                    <Spatial360Icon className="h-4 w-4 shrink-0 transition-transform duration-500 group-hover:rotate-90" />
                    <span>{t.nav.cta}</span>
                  </Link>
                </Magnetic>
              )}

              {/* Architectural Atelier Menu Toggle */}
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-label={menuOpen ? t.nav.menuClose : t.nav.menuOpen}
                  className={`group inline-flex shrink-0 whitespace-nowrap items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium transition-all duration-300 cursor-pointer ${
                    menuOpen
                      ? "border-bronze/60 bg-bronze/15 text-travertine hover:bg-bronze hover:border-bronze"
                      : isLightBar
                        ? "border-espresso/18 bg-alabaster/70 text-espresso hover:border-bronze"
                        : "border-travertine/25 bg-espresso/30 text-travertine backdrop-blur-md hover:border-bronze-light"
                  }`}
                >
                  <span
                    className={`hidden sm:inline ${
                      isArabic
                        ? "tracking-normal"
                        : "tracking-[0.18em] uppercase text-[11px]"
                    }`}
                  >
                    {menuOpen ? t.nav.menuClose : t.nav.menuOpen}
                  </span>

                  <span className="relative flex h-3.5 w-4 flex-col items-end justify-center gap-1.5">
                    <span
                      className={`h-[1.25px] bg-current transition-all duration-300 ${
                        menuOpen
                          ? "w-4 translate-y-[3.6px] rotate-45"
                          : "w-4 group-hover:w-3"
                      }`}
                    />
                    <span
                      className={`h-[1.25px] bg-current transition-all duration-300 ${
                        menuOpen
                          ? "w-4 -translate-y-[3.6px] -rotate-45"
                          : "w-2.5 group-hover:w-4"
                      }`}
                    />
                  </span>
                </button>
              </Magnetic>
            </div>
          </div>

          {/* Hairline Burnished Bronze Scroll Progress Indicator */}
          {!menuOpen && (
            <div className="pointer-events-none absolute bottom-0 inset-x-0 h-[1.5px] bg-transparent">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left rtl:origin-right bg-gradient-to-r from-bronze via-bronze-light to-bronze will-change-transform"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          )}
        </div>
      </header>

      {/* ================================================================
          FULL-SCREEN ARCHITECTURAL ATELIER CURTAIN MENU
          ================================================================ */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="MANARA Navigation Menu"
        style={{ display: "none", clipPath: "inset(0% 0% 100% 0%)" }}
        className="fixed inset-0 z-40 flex-col justify-between bg-espresso text-travertine pt-28 pb-10 px-6 md:px-12 overflow-y-auto"
      >
        <div className="pointer-events-none absolute -top-24 start-1/3 h-96 w-96 rounded-full bg-bronze/12 blur-[140px]" />

        <div className="container mx-auto my-auto grid gap-12 lg:grid-cols-12 items-center">
          {/* Start Column: Monumental Numbered Navigation */}
          <div className="lg:col-span-7 space-y-2">
            <p
              className={`atelier-fade mb-6 flex items-center gap-3 text-xs text-bronze-light ${
                isArabic
                  ? "tracking-normal text-sm"
                  : "tracking-[0.26em] uppercase"
              }`}
            >
              <span className="h-px w-8 bg-bronze" />
              <span>{t.nav.menuEyebrow}</span>
            </p>

            <nav className="flex flex-col divide-y divide-travertine/10">
              {atelierItems.map((item) => (
                <div key={item.index} className="overflow-hidden py-3.5 md:py-4">
                  <Link
                    href={item.href}
                    onMouseEnter={() => setActivePreview(item.propertyIdx)}
                    onClick={() => setMenuOpen(false)}
                    className="atelier-item group flex items-baseline justify-between gap-4"
                  >
                    <div className="flex items-baseline gap-5 md:gap-7">
                      <span className="font-mono text-xs text-bronze/80 transition-colors group-hover:text-bronze-light">
                        {item.index}
                      </span>
                      <span
                        className={`font-editorial text-3xl sm:text-5xl md:text-6xl font-light text-travertine/85 transition-all duration-300 group-hover:text-sand group-hover:translate-x-2 rtl:group-hover:-translate-x-2 ${
                          isArabic ? "leading-snug" : "leading-none"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>

                    <ArchArrowUpRight className="h-6 w-6 text-travertine/25 transition-all duration-300 group-hover:text-bronze-light group-hover:translate-x-1 group-hover:-translate-y-1 shrink-0" />
                  </Link>
                </div>
              ))}
            </nav>
          </div>

          {/* End Column: Interactive Dubai Sanctuary Hover Preview */}
          <div className="atelier-fade hidden lg:flex lg:col-span-5 flex-col gap-5">
            <div className="flex items-center justify-between text-xs text-travertine/55">
              <span
                className={
                  isArabic ? "tracking-normal" : "tracking-[0.22em] uppercase"
                }
              >
                {t.nav.menuFeaturedLabel}
              </span>
              <span className="font-mono text-bronze-light">
                {previewProperty.code}
              </span>
            </div>

            <Link
              href={`/property/${previewProperty.id}`}
              onClick={() => setMenuOpen(false)}
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-travertine/12 bg-espresso-soft"
            >
              <Image
                key={previewProperty.id}
                src={previewProperty.image}
                alt={previewProperty.title[locale]}
                fill
                sizes="40vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/20 to-transparent" />

              <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-bronze-light">
                    {previewProperty.location[locale]}
                  </p>
                  <h4 className="font-editorial mt-1 text-2xl text-travertine">
                    {previewProperty.title[locale]}
                  </h4>
                  <p className="mt-1 text-sm text-sand/85">
                    {previewProperty.price[locale]}
                  </p>
                </div>

                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-travertine/25 bg-espresso/60 text-travertine backdrop-blur-md transition group-hover:border-bronze group-hover:bg-bronze">
                  <ArchArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>

            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-travertine/10 bg-espresso-soft/60 p-5 text-xs text-travertine/70">
              <div className="flex items-start gap-2.5">
                <ArchPinIcon className="h-4 w-4 text-bronze shrink-0 mt-0.5" />
                <span>{t.footer.address}</span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <ArchConciergeLineIcon className="h-3.5 w-3.5 text-bronze shrink-0" />
                  <span dir="ltr">{t.footer.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ArchMailIcon className="h-3.5 w-3.5 text-bronze shrink-0" />
                  <span className="truncate">{t.footer.email}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Atelier Menu Footer Strip */}
        <div className="atelier-fade container mx-auto mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-travertine/10 pt-6 text-xs text-travertine/45">
          <span>{t.footer.address}</span>
          <span className="tracking-[0.2em] uppercase text-bronze-light/70">
            {t.footer.coordinates}
          </span>
        </div>
      </div>
    </>
  );
}
