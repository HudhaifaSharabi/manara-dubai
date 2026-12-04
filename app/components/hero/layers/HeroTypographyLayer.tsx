"use client";

import { forwardRef, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLanguage } from "../../../context/LanguageContext";

/**
 * LAYER 3 — HERO TYPOGRAPHY PLANE (z-20, 0.85x independent floating parallax)
 * Speaks directly to the visitor ("Your Dubai Home") to invite them to scroll and step inside.
 */
const HeroTypographyLayer = forwardRef<HTMLDivElement>(
  function HeroTypographyLayer(_, ref) {
    const { isArabic } = useLanguage();
    const pointerLayerRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
      const target = pointerLayerRef.current;
      if (!target) return;
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(pointer: coarse)").matches
      ) {
        return;
      }

      const xTo = gsap.quickTo(target, "x", {
        duration: 1.1,
        ease: "power3.out",
      });
      const yTo = gsap.quickTo(target, "y", {
        duration: 1.1,
        ease: "power3.out",
      });

      const onMove = (e: MouseEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        xTo(nx * -20);
        yTo(ny * -12);
      };

      window.addEventListener("mousemove", onMove, { passive: true });
      return () => window.removeEventListener("mousemove", onMove);
    }, []);

    return (
      <div
        ref={ref}
        data-hero-layer="typography"
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center will-change-transform"
      >
        {/* Invisible feathered Espresso atmospheric halo guaranteeing 100% razor-sharp legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_58%_38%_at_50%_50%,rgba(22,20,18,0.62)_0%,rgba(22,20,18,0.22)_58%,transparent_100%)]"
        />

        <div
          ref={pointerLayerRef}
          className="hero-title-stage relative z-10 flex flex-col items-center will-change-transform"
        >
          {/* Direct, Clear, Scroll-Motivating Luxury Headline */}
          <h1
            className={`font-editorial font-normal text-alabaster select-none [text-shadow:0_4px_24px_rgba(22,20,18,0.85),0_16px_48px_rgba(22,20,18,0.72)] ${
              isArabic
                ? "text-4xl sm:text-6xl md:text-7xl lg:text-[5.25rem] leading-[1.24]"
                : "text-5xl sm:text-7xl md:text-[5.25rem] lg:text-[6.5rem] leading-[1.0] tracking-[0.005em]"
            }`}
          >
            <span className="block overflow-hidden py-1">
              <span className="hero-line block will-change-transform">
                {isArabic ? "ادخل منزلك القادم" : "Walk Inside"}
              </span>
            </span>
            <span className="block overflow-hidden py-1">
              <span className="hero-line block italic text-sand will-change-transform">
                {isArabic ? "في دبي من هنا." : "Your Dubai Home."}
              </span>
            </span>
          </h1>

          {/* Razor-Thin Burnished Bronze Horizon Rule */}
          <div className="mt-7 h-px w-16 overflow-hidden">
            <div className="hero-rule h-full w-full origin-center bg-gradient-to-r from-transparent via-bronze-light to-transparent will-change-transform" />
          </div>
        </div>
      </div>
    );
  },
);

export default HeroTypographyLayer;
