"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLanguage } from "../../context/LanguageContext";
import { useSmoothScroll } from "../providers/SmoothScrollProvider";
import HeroBackdropLayer from "./layers/HeroBackdropLayer";
import HeroMidgroundLayer from "./layers/HeroMidgroundLayer";
import HeroTypographyLayer from "./layers/HeroTypographyLayer";
import HeroForegroundLayer from "./layers/HeroForegroundLayer";

gsap.registerPlugin(ScrollTrigger);

export default function ManaraHero() {
  const { locale, isArabic } = useLanguage();
  const { scrollToTarget } = useSmoothScroll();

  const outerSectionRef = useRef<HTMLElement>(null);
  const heroFrameRef = useRef<HTMLDivElement>(null);

  // Independent Layer Refs — full control over every depth plane
  const backdropRef = useRef<HTMLDivElement>(null);
  const midgroundRef = useRef<HTMLDivElement>(null);
  const typographyRef = useRef<HTMLDivElement>(null);
  const foregroundRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  // Symmetrical Center-Split Architectural Opening Shutters (keeps WebGL 100% unclipped!)
  const shutterLeftRef = useRef<HTMLDivElement>(null);
  const shutterRightRef = useRef<HTMLDivElement>(null);
  const centerSeamRef = useRef<HTMLDivElement>(null);

  // Shared real-time scroll progress (0 -> 1) read at 60FPS by Three.js WebGL layers
  const scrollProgressRef = useRef(0);
  const prevLocaleRef = useRef(locale);

  // =========================================================================
  // 1. SYMMETRICAL CENTER-OPENING CHOREOGRAPHY
  //    Beat 1: Direct phrase appears centered on Espresso
  //    Beat 2: Symmetrical architectural doors part smoothly from DEAD-CENTER outward,
  //            revealing the full-frame live video cleanly (zero cropping bug!)
  //    Beat 3: Quiet Navbar arrival + Scroll Whisper
  // =========================================================================
  useGSAP(
    () => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const notifyNavbar = () => {
        window.dispatchEvent(new CustomEvent("manara:hero-revealed"));
      };

      if (reduced) {
        gsap.set([shutterLeftRef.current, shutterRightRef.current, centerSeamRef.current], {
          display: "none",
        });
        notifyNavbar();
        return;
      }

      const ctx = gsap.context(() => {
        // Video sits at full 100% viewport from Frame 0 — only gently scaled from center
        gsap.set(backdropRef.current, { scale: 1.08 });
        gsap.set(midgroundRef.current, { opacity: 0, scale: 0.9 });
        gsap.set(foregroundRef.current, { opacity: 0, scale: 1.06 });
        gsap.set(scrollCueRef.current, { opacity: 0, y: 12 });
        gsap.set(".hero-title-stage", { scale: 1.1 });
        gsap.set(".hero-rule", { scaleX: 0 });
        gsap.set(centerSeamRef.current, { scaleY: 0, opacity: 0.85 });

        const tl = gsap.timeline();

        // BEAT 1 — Pure Espresso Silence: Direct Headline enters dead-center
        tl.fromTo(
          ".hero-line",
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.13,
            ease: "power4.out",
          },
          0.12,
        )
          .to(
            ".hero-rule",
            {
              scaleX: 1,
              duration: 0.7,
              ease: "power3.inOut",
            },
            0.5,
          )
          // Delicate Burnished Bronze vertical seam traces the exact center axis
          .to(
            centerSeamRef.current,
            {
              scaleY: 1,
              duration: 0.55,
              ease: "power3.inOut",
            },
            0.68,
          )

          // BEAT 2 — Symmetrical Center-Split Doors Part Cleanly Left & Right from 50%
          .to(
            centerSeamRef.current,
            {
              opacity: 0,
              duration: 0.25,
              ease: "power2.out",
            },
            1.18,
          )
          .to(
            shutterLeftRef.current,
            {
              xPercent: -101,
              duration: 1.25,
              ease: "power4.inOut",
            },
            1.15,
          )
          .to(
            shutterRightRef.current,
            {
              xPercent: 101,
              duration: 1.25,
              ease: "power4.inOut",
            },
            1.15,
          )
          .to(
            backdropRef.current,
            {
              scale: 1,
              duration: 1.35,
              ease: "power3.out",
            },
            1.15,
          )
          .to(
            ".hero-title-stage",
            {
              scale: 0.96,
              duration: 1.25,
              ease: "power3.inOut",
            },
            1.15,
          )
          .to(
            midgroundRef.current,
            {
              opacity: 1,
              scale: 1,
              duration: 1.1,
              ease: "power3.out",
            },
            1.4,
          )
          .to(
            foregroundRef.current,
            {
              opacity: 1,
              scale: 1,
              duration: 1.05,
              ease: "power3.out",
            },
            1.45,
          )
          .set(
            [shutterLeftRef.current, shutterRightRef.current, centerSeamRef.current],
            { display: "none" },
            2.45,
          )

          // BEAT 3 — Quiet Arrival: Reveal Navbar + Scroll Whisper
          .call(notifyNavbar, undefined, 1.8)
          .to(
            scrollCueRef.current,
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "power3.out",
            },
            1.9,
          );
      }, outerSectionRef);

      return () => ctx.revert();
    },
    { scope: outerSectionRef },
  );

  // Subtle text re-reveal ONLY when switching EN <-> AR
  useGSAP(
    () => {
      if (prevLocaleRef.current === locale) return;
      prevLocaleRef.current = locale;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".hero-line",
        { yPercent: 45, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
        },
      );
    },
    { scope: typographyRef, dependencies: [locale], revertOnUpdate: false },
  );

  // =========================================================================
  // 2. INDEPENDENT 4-LAYER SCROLL DEPTH CHOREOGRAPHY (GSAP ScrollTrigger scrub)
  // =========================================================================
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const ctx = gsap.context(() => {
        const scrollTl = gsap.timeline({
          scrollTrigger: {
            trigger: outerSectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
            },
          },
        });

        scrollTl
          .to(
            heroFrameRef.current,
            {
              scale: 0.92,
              borderRadius: "32px",
              y: 22,
              ease: "none",
            },
            0,
          )
          // Layer 1 (Backdrop — 0.2x slowest deep drift)
          .to(
            backdropRef.current,
            {
              yPercent: 10,
              ease: "none",
            },
            0,
          )
          // Layer 2 (Midground 3D — 0.55x medium depth lift)
          .to(
            midgroundRef.current,
            {
              yPercent: -6,
              ease: "none",
            },
            0,
          )
          // Layer 3 (Typography — 0.85x serene upward float & fade)
          .to(
            typographyRef.current,
            {
              y: -110,
              opacity: 0,
              ease: "none",
            },
            0,
          )
          // Layer 4 (Foreground Portal — 1.35x fastest walk-through threshold parting!)
          .to(
            ".fg-pillar-left",
            {
              xPercent: -45,
              ease: "none",
            },
            0,
          )
          .to(
            ".fg-pillar-right",
            {
              xPercent: 45,
              ease: "none",
            },
            0,
          )
          .to(
            ".fg-hairline-frame",
            {
              scale: 1.18,
              opacity: 0,
              ease: "none",
            },
            0,
          )
          .to(
            scrollCueRef.current,
            {
              opacity: 0,
              y: -16,
              duration: 0.2,
              ease: "none",
            },
            0,
          );
      }, outerSectionRef);

      return () => ctx.revert();
    },
    { scope: outerSectionRef },
  );

  return (
    <section
      id="residences"
      ref={outerSectionRef}
      className="relative w-full bg-travertine"
    >
      <div
        ref={heroFrameRef}
        className="relative h-[100svh] w-full overflow-hidden bg-espresso shadow-[0_32px_90px_-28px_rgba(22,20,18,0.45)] will-change-transform"
      >
        {/* LAYER 1: Live Full-Frame WebGL Video Backdrop (z-0 · 0.2x) */}
        <HeroBackdropLayer
          ref={backdropRef}
          scrollProgressRef={scrollProgressRef}
        />

        {/* LAYER 2: Midground Atmospheric Golden Embers (z-10 · 0.55x) */}
        <HeroMidgroundLayer
          ref={midgroundRef}
          scrollProgressRef={scrollProgressRef}
        />

        {/* SYMMETRICAL CENTER-OPENING ARCHITECTURAL SHUTTERS (z-[15] — sits behind Typography z-20!) */}
        <div
          ref={shutterLeftRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-[15] w-1/2 bg-espresso will-change-transform"
        />
        <div
          ref={shutterRightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-[15] w-1/2 bg-espresso will-change-transform"
        />
        <div
          ref={centerSeamRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-[16] w-px -translate-x-1/2 origin-center bg-gradient-to-b from-transparent via-bronze-light/80 to-transparent will-change-transform"
        />

        {/* LAYER 3: Direct Scroll-Motivating Statement (z-20 · 0.85x) */}
        <HeroTypographyLayer ref={typographyRef} />

        {/* LAYER 4: Foreground Architectural Portal Framing (z-30 · 1.35x) */}
        <HeroForegroundLayer ref={foregroundRef} />

        {/* Minimalist Scroll Whisper + 1px Vertical Burnished Bronze Thread */}
        <div
          ref={scrollCueRef}
          className="absolute bottom-7 left-1/2 z-30 -translate-x-1/2 flex flex-col items-center"
        >
          <button
            type="button"
            onClick={() => scrollToTarget("#philosophy")}
            aria-label={isArabic ? "مرّر للاستكشاف" : "Scroll to explore"}
            className="group flex flex-col items-center gap-2.5 cursor-pointer"
          >
            <span
              className={`text-[9px] font-medium text-travertine/70 transition-colors duration-300 group-hover:text-bronze-light ${
                isArabic
                  ? "tracking-normal text-[11px]"
                  : "tracking-[0.34em] uppercase"
              }`}
            >
              {isArabic ? "استكشف" : "Scroll"}
            </span>
            <div className="relative h-10 w-px overflow-hidden bg-travertine/20">
              <span className="absolute top-0 left-0 h-4 w-full bg-gradient-to-b from-transparent via-bronze-light to-travertine animate-[scrollThread_2.4s_cubic-bezier(0.65,0,0.35,1)_infinite]" />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
