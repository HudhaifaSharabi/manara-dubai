"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Spatial360Icon,
  ArchPan360Icon,
  ArchArrowUpRight,
  ArchCloseIcon,
  ArchPlusIcon,
  ArchMinusIcon,
  ArchPlayIcon,
  ArchPauseIcon,
} from "./ui/ArchitecturalIcons";
import { useLanguage } from "../context/LanguageContext";
import Magnetic from "./ui/Magnetic";
import {
  getPropertyTourManifest,
  getRoomThumbUrl,
} from "../data/tourManifest";
import type {
  ManaraSpatialEngineHandle,
  TileStreamStats,
} from "./tour/ManaraSpatialEngine";

gsap.registerPlugin(ScrollTrigger);

const ManaraSpatialEngine = dynamic(
  () => import("./tour/ManaraSpatialEngine"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-espresso">
        <div className="h-11 w-11 animate-spin rounded-full border border-bronze/25 border-t-bronze-light" />
      </div>
    ),
  }
);

/**
 * EXPANDING / RECEDING ARCHITECTURAL 360° CHAMBER
 * Powered by MANARA's real 6-Face Multi-Resolution CubeMap Walkthrough Engine.
 * - Entering from Travertine Philosophy: Framed portal smoothly EXPANDS to 100% full-bleed viewport
 * - Exiting into Horizontal Residences: Full-bleed chamber RECEDES gracefully back into Travertine stone
 */
export default function SpatialShowcase360() {
  const { locale, isArabic } = useLanguage();

  const manifest = useMemo(() => getPropertyTourManifest("1"), []);
  const showcaseRooms = useMemo(
    () => manifest.rooms.slice(0, 5),
    [manifest.rooms]
  );

  const [isActive, setIsActive] = useState(false);
  const [activeRoomId, setActiveRoomId] = useState(showcaseRooms[0].id);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [streamStats, setStreamStats] = useState<TileStreamStats>({
    maxLoadedLevel: 0,
    targetLod: 2,
    loadedTiles: 0,
    activeDownloads: 0,
  });

  const sectionRef = useRef<HTMLElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const coverImageRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ManaraSpatialEngineHandle | null>(null);

  const currentRoom = useMemo(
    () =>
      showcaseRooms.find((r) => r.id === activeRoomId) ?? showcaseRooms[0],
    [showcaseRooms, activeRoomId]
  );

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const ctx = gsap.context(() => {
        // Phase A — EXPAND from framed architectural window -> 100% Full-Bleed Portal
        gsap.fromTo(
          portalRef.current,
          { scale: 0.86, borderRadius: "32px" },
          {
            scale: 1,
            borderRadius: "0px",
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 92%",
              end: "top 10%",
              scrub: 1,
            },
          }
        );

        // Phase B — RECEDE back into framed architectural stone plate on exit -> Collection
        gsap.fromTo(
          portalRef.current,
          { scale: 1, borderRadius: "0px" },
          {
            scale: 0.91,
            borderRadius: "32px",
            ease: "none",
            immediateRender: false,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "bottom 92%",
              end: "bottom top",
              scrub: 1,
            },
          }
        );

        // Subtle internal image parallax depth while scrolling past cover
        if (coverImageRef.current) {
          gsap.fromTo(
            coverImageRef.current,
            { yPercent: -6, scale: 1.12 },
            {
              yPercent: 6,
              scale: 1.04,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            }
          );
        }
      }, sectionRef);

      return () => ctx.revert();
    },
    { scope: sectionRef }
  );

  const handleRoomSwitch = useCallback(
    (roomId: string) => {
      if (isActive && engineRef.current) {
        void engineRef.current.switchRoom(roomId);
      } else {
        setActiveRoomId(roomId);
      }
    },
    [isActive]
  );

  const qualityLabel =
    streamStats.maxLoadedLevel >= 4
      ? isArabic
        ? "8K تقريب"
        : "8K ZOOM"
      : streamStats.maxLoadedLevel >= 3
        ? isArabic
          ? "4K فائقة"
          : "4K LIVE"
        : streamStats.maxLoadedLevel === 2
          ? "2K HD"
          : isArabic
            ? "تحميل حي"
            : "STREAMING";

  return (
    <section
      id="spatial-showcase"
      ref={sectionRef}
      className="relative w-full bg-travertine py-8 md:py-12"
    >
      {/* Full-Bleed Expanding / Receding Architectural Chamber */}
      <div
        ref={portalRef}
        className="relative h-[88svh] min-h-[580px] max-h-[920px] w-full overflow-hidden bg-espresso text-travertine shadow-[0_36px_100px_-30px_rgba(22,20,18,0.5)] will-change-transform"
      >
        {/* ================================================================
            VIEWPORT: REAL CUBEMAP COVER <-> LIVE 6-FACE 360° WALKTHROUGH
            ================================================================ */}
        {!isActive ? (
          <div className="relative h-full w-full overflow-hidden">
            <div
              ref={coverImageRef}
              className="absolute inset-0 h-full w-full will-change-transform"
            >
              {/* Real cubemap room preview photograph */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={currentRoom.id}
                src={getRoomThumbUrl(currentRoom)}
                alt={currentRoom.name[locale]}
                className="h-full w-full object-cover brightness-[0.65] transition-opacity duration-700"
              />
            </div>

            {/* Quiet Luxury Espresso Depth Vignette */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-espresso/60 via-espresso/18 to-espresso/82" />

            {/* Sculpted Minimalist Center Stage */}
            <div className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center">
              <p
                className={`text-[11px] font-medium text-bronze-light ${
                  isArabic
                    ? "tracking-normal text-xs"
                    : "tracking-[0.3em] uppercase"
                }`}
              >
                {isArabic
                  ? "جولة مكانية حقيقية متعددة الغرف · 360°"
                  : "REAL MULTI-ROOM 360° WALKTHROUGH"}
              </p>

              <h2
                className={`font-editorial mt-4 max-w-3xl font-light text-travertine [text-shadow:0_8px_36px_rgba(22,20,18,0.6)] ${
                  isArabic
                    ? "text-4xl sm:text-5xl md:text-6xl leading-[1.25]"
                    : "text-4xl sm:text-6xl md:text-7xl leading-[1.04]"
                }`}
              >
                {isArabic
                  ? "تجوّل داخل الغرفة الآن."
                  : "Step Inside the Room."}
              </h2>

              <p className="mt-3 max-w-md text-sm text-sand/85">
                {isArabic
                  ? "اسحب للتجول 360° وانقر على حلقات الأرضية البرونزية للمشي بين الغرف بدقة 4K."
                  : "Drag to look 360° and click the bronze floor rings to walk smoothly from room to room in 4K."}
              </p>

              <div className="mt-9">
                <Magnetic strength={0.32}>
                  <button
                    type="button"
                    onClick={() => setIsActive(true)}
                    className="group relative flex h-32 w-32 sm:h-36 sm:w-36 flex-col items-center justify-center rounded-full border border-bronze-light/60 bg-espresso/50 text-travertine backdrop-blur-md transition-all duration-500 hover:border-bronze hover:bg-bronze shadow-[0_24px_70px_-15px_rgba(22,20,18,0.85)] cursor-pointer"
                  >
                    <svg
                      className="pointer-events-none absolute -inset-2.5 h-[calc(100%+20px)] w-[calc(100%+20px)] animate-[spin_26s_linear_infinite]"
                      viewBox="0 0 180 180"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="90"
                        cy="90"
                        r="86"
                        stroke="#C9A67E"
                        strokeWidth="0.9"
                        strokeDasharray="3 8"
                        strokeOpacity="0.65"
                      />
                    </svg>
                    <Spatial360Icon className="h-6 w-6 text-bronze-light transition-transform duration-500 group-hover:rotate-90 group-hover:text-travertine" />
                    <span className="font-editorial mt-1.5 text-xl text-sand group-hover:text-travertine">
                      {isArabic ? "دخول 360°" : "Enter 360°"}
                    </span>
                  </button>
                </Magnetic>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative h-full w-full">
            <ManaraSpatialEngine
              rooms={manifest.rooms}
              activeRoomId={activeRoomId}
              onActiveRoomChange={setActiveRoomId}
              locale={locale}
              autoOrbit={autoOrbit}
              engineRef={engineRef}
              onStreamStats={setStreamStats}
              className="h-full w-full"
            />

            {/* Minimal Floating Controls When Active */}
            <div className="pointer-events-none absolute inset-x-5 top-5 z-30 flex items-center justify-between gap-3 sm:inset-x-6 sm:top-6">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-travertine/18 bg-espresso/80 px-4 py-2 text-xs text-travertine backdrop-blur-xl">
                <ArchPan360Icon className="h-4 w-4 text-bronze-light" />
                <span>
                  {isArabic
                    ? "اسحب للاستكشاف · انقر الحلقات للمشي"
                    : "Drag to Look · Click Floor Rings to Walk"}
                </span>
                <span className="hidden h-3 w-px bg-travertine/20 sm:inline-block" />
                <span className="hidden font-mono text-[10px] text-bronze-light sm:inline-block">
                  {qualityLabel}
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoOrbit((v) => !v)}
                  aria-label="Auto Orbit"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-xl transition cursor-pointer ${
                    autoOrbit
                      ? "border-bronze-light bg-bronze text-travertine"
                      : "border-travertine/20 bg-espresso/80 text-travertine hover:border-bronze"
                  }`}
                >
                  {autoOrbit ? (
                    <ArchPauseIcon className="h-4 w-4" />
                  ) : (
                    <ArchPlayIcon className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.zoomIn()}
                  aria-label="Zoom In"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-travertine/20 bg-espresso/80 text-travertine backdrop-blur-xl transition hover:border-bronze cursor-pointer"
                >
                  <ArchPlusIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.zoomOut()}
                  aria-label="Zoom Out"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-travertine/20 bg-espresso/80 text-travertine backdrop-blur-xl transition hover:border-bronze cursor-pointer"
                >
                  <ArchMinusIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsActive(false)}
                  aria-label="Exit 360 Preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-travertine/20 bg-espresso/80 text-travertine backdrop-blur-xl transition hover:border-bronze hover:bg-bronze cursor-pointer"
                >
                  <ArchCloseIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            WHISPER-THIN BOTTOM ARCHITECTURAL ROOM INDEX
            ================================================================ */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 border-t border-travertine/12 bg-gradient-to-t from-espresso/88 via-espresso/50 to-transparent px-4 sm:px-6 md:px-12 py-4 sm:py-5">
          <div className="container mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
            {/* Minimal Hairline Room Switcher (Single smooth scrollable line on mobile!) */}
            <div className="pointer-events-auto flex items-center gap-5 sm:gap-9 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {showcaseRooms.map((room) => {
                const selected = room.id === currentRoom.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => handleRoomSwitch(room.id)}
                    className={`group relative shrink-0 whitespace-nowrap pb-1.5 text-start transition-colors cursor-pointer ${
                      selected
                        ? "text-travertine"
                        : "text-travertine/45 hover:text-travertine/85"
                    }`}
                  >
                    <span className="font-mono text-[10px] text-bronze-light me-2">
                      {room.index}
                    </span>
                    <span className="font-editorial text-base sm:text-xl">
                      {room.name[locale]}
                    </span>
                    <span
                      className={`absolute bottom-0 inset-x-0 h-px bg-bronze-light transition-transform duration-500 origin-left rtl:origin-right ${
                        selected
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Direct Fullscreen Awwwards 360° Studio Link */}
            <Link
              href="/tour/1"
              className="pointer-events-auto inline-flex shrink-0 self-start sm:self-auto items-center gap-2 rounded-full border border-bronze/45 bg-espresso/75 px-4 py-2 text-xs text-sand backdrop-blur-md transition-all hover:border-bronze-light hover:bg-bronze hover:text-travertine"
            >
              <span
                className={
                  isArabic
                    ? "tracking-normal text-sm"
                    : "tracking-[0.18em] uppercase"
                }
              >
                {isArabic ? "فتح الاستوديو الكامل 360°" : "Open Full 360° Studio"}
              </span>
              <ArchArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
