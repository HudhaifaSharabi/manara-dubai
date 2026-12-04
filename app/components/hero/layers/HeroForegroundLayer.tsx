"use client";

import { forwardRef, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

/**
 * LAYER 4 — FOREGROUND ARCHITECTURAL PORTAL PLANE (z-30, 1.35x fastest depth parallax)
 * Creates a physical architectural threshold around the edges of the viewport.
 * Moves faster than typography & backdrop on pointer drift, and parts outward on scroll
 * like walking through a sculptural doorway into the sanctuary.
 */
const HeroForegroundLayer = forwardRef<HTMLDivElement>(
  function HeroForegroundLayer(_, ref) {
    const driftRef = useRef<HTMLDivElement>(null);

    // Fastest foreground inverse parallax (1.35x) for unmistakable Z-depth
    useGSAP(() => {
      const target = driftRef.current;
      if (!target) return;
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(pointer: coarse)").matches
      ) {
        return;
      }

      const xTo = gsap.quickTo(target, "x", {
        duration: 0.95,
        ease: "power3.out",
      });
      const yTo = gsap.quickTo(target, "y", {
        duration: 0.95,
        ease: "power3.out",
      });

      const onMove = (e: MouseEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        xTo(nx * -42);
        yTo(ny * -24);
      };

      window.addEventListener("mousemove", onMove, { passive: true });
      return () => window.removeEventListener("mousemove", onMove);
    }, []);

    return (
      <div
        ref={ref}
        data-hero-layer="foreground"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden will-change-transform"
      >
        <div
          ref={driftRef}
          className="absolute -inset-8 will-change-transform"
        >
          {/* Left Sculpted Architectural Threshold Pillar (soft out-of-focus foreground depth) */}
          <div className="fg-pillar-left absolute inset-y-0 left-0 w-[10vw] sm:w-[8.5vw] max-w-[140px] bg-gradient-to-r from-espresso via-espresso/75 to-transparent will-change-transform">
            <div className="absolute inset-y-12 right-3 w-px bg-gradient-to-b from-transparent via-bronze-light/35 to-transparent" />
          </div>

          {/* Right Sculpted Architectural Threshold Pillar */}
          <div className="fg-pillar-right absolute inset-y-0 right-0 w-[10vw] sm:w-[8.5vw] max-w-[140px] bg-gradient-to-l from-espresso via-espresso/75 to-transparent will-change-transform">
            <div className="absolute inset-y-12 left-3 w-px bg-gradient-to-b from-transparent via-bronze-light/35 to-transparent" />
          </div>

          {/* Delicate Hairline Architectural Portal Perimeter (starts cleanly below Navbar) */}
          <div className="fg-hairline-frame absolute top-24 sm:top-28 bottom-10 sm:bottom-12 inset-x-10 sm:inset-x-16 rounded-[2px] border border-travertine/[0.07] will-change-transform">
            {/* Subtle Burnished Bronze Corner Ticks */}
            <span className="absolute -top-px -left-px h-5 w-5 border-t border-l border-bronze-light/55" />
            <span className="absolute -top-px -right-px h-5 w-5 border-t border-r border-bronze-light/55" />
            <span className="absolute -bottom-px -left-px h-5 w-5 border-b border-l border-bronze-light/55" />
            <span className="absolute -bottom-px -right-px h-5 w-5 border-b border-r border-bronze-light/55" />
          </div>

          {/* Bottom Soft Architectural Grounding Veil */}
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-espresso/88 via-espresso/35 to-transparent" />
        </div>
      </div>
    );
  },
);

export default HeroForegroundLayer;
