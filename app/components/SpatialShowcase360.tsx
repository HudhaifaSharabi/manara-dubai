"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  Spatial360Icon,
  ArchPan360Icon,
  ArchArrowUpRight,
  ArchCloseIcon,
  ArchPlusIcon,
  ArchMinusIcon,
} from "./ui/ArchitecturalIcons";
import { useLanguage } from "../context/LanguageContext";
import Magnetic from "./ui/Magnetic";

gsap.registerPlugin(ScrollTrigger);

type HotspotItem = {
  id: string;
  position: [number, number, number];
  title: { en: string; ar: string };
  detail: { en: string; ar: string };
  targetRoomIndex?: number;
};

type SpatialRoom = {
  id: string;
  index: string;
  name: { en: string; ar: string };
  enclave: { en: string; ar: string };
  image: string;
  hotspots: HotspotItem[];
};

const SPATIAL_ROOMS: SpatialRoom[] = [
  {
    id: "arrival-gallery",
    index: "01",
    name: { en: "Arrival Gallery", ar: "بهو الاستقبال" },
    enclave: { en: "Emirates Hills", ar: "إيميريتس هيلز" },
    image: "/featured-properties/ai-generated-modern-styled-entryway.jpg",
    hotspots: [
      {
        id: "chandelier",
        position: [0.4, 1.35, -4.6],
        title: { en: "Sculptural Lighting", ar: "إضاءة نحتية خاصة" },
        detail: {
          en: "Hand-blown alabaster & bronze luminaire with smart warm dimming.",
          ar: "ثريا ألاباستر منفوخة يدوياً مع برونز مصقول وتحكم ذكي بالإضاءة.",
        },
      },
      {
        id: "staircase",
        position: [3.2, -0.2, -3.5],
        title: { en: "Floating Smoked Oak", ar: "درج بلوط معلق" },
        detail: {
          en: "Cantilevered timber treads paired with frameless structural glass.",
          ar: "درجات خشبية عائمة مع حاجز زجاجي صافي بدون إطارات.",
        },
      },
      {
        id: "portal-salon",
        position: [-2.6, -0.5, -4.1],
        title: { en: "Enter Twilight Salon", ar: "دخول مجلس المساء" },
        detail: { en: "", ar: "" },
        targetRoomIndex: 1,
      },
    ],
  },
  {
    id: "twilight-salon",
    index: "02",
    name: { en: "Twilight Salon", ar: "مجلس المساء" },
    enclave: { en: "Downtown Dubai", ar: "داون تاون دبي" },
    image:
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
    hotspots: [
      {
        id: "bronze-ring-light",
        position: [0.1, 1.45, -4.6],
        title: { en: "Brushed Bronze Halo", ar: "ثريا البرونز المصقول" },
        detail: {
          en: "Bespoke warm ribbon luminaire crafted for high-floor serenity.",
          ar: "إضاءة معمارية مصممة خصيصاً لهدوء الأدوار العليا.",
        },
      },
      {
        id: "drapery",
        position: [-2.1, 0.25, -4.3],
        title: { en: "Soundproof Glazing", ar: "زجاج عازل للصوت" },
        detail: {
          en: "Triple-glazed windows keeping the city whisper-quiet inside.",
          ar: "نوافذ ثلاثية عازلة للصوت والحرارة لهدوء تام في قلب دبي.",
        },
      },
      {
        id: "portal-terrace",
        position: [3.1, -0.35, -3.6],
        title: { en: "Enter Limestone Pavilion", ar: "دخول جناح الترافرتين" },
        detail: { en: "", ar: "" },
        targetRoomIndex: 2,
      },
    ],
  },
  {
    id: "limestone-pavilion",
    index: "03",
    name: { en: "Limestone Pavilion", ar: "جناح الترافرتين" },
    enclave: { en: "Dubai Hills", ar: "دبي هيلز" },
    image: "/featured-properties/2.jpg",
    hotspots: [
      {
        id: "double-height",
        position: [1.4, 1.15, -4.5],
        title: { en: "Double-Height Volume", ar: "ارتفاع مزدوج مفتوح" },
        detail: {
          en: "7.2-meter ceiling volume clad in European oak and warm stone.",
          ar: "ارتفاع داخلي 7.2 متر مكسو بالبلوط الأوروبي والحجر الطبيعي.",
        },
      },
      {
        id: "portal-gallery",
        position: [-2.8, -0.4, -4.0],
        title: { en: "Return to Gallery", ar: "العودة لبهو الاستقبال" },
        detail: { en: "", ar: "" },
        targetRoomIndex: 0,
      },
    ],
  },
];

function CameraFovController({ fov }: { fov: number }) {
  useFrame((state) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    if ("fov" in cam && Math.abs(cam.fov - fov) > 0.05) {
      cam.fov = THREE.MathUtils.lerp(cam.fov, fov, 0.14);
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

function PanoramaCylinder({
  room,
  locale,
  activeHotspotId,
  onSelectHotspot,
  onChangeRoom,
}: {
  room: SpatialRoom;
  locale: "en" | "ar";
  activeHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  onChangeRoom: (idx: number) => void;
}) {
  const baseTexture = useTexture(room.image);

  const texture = useMemo(() => {
    const cloned = baseTexture.clone();
    cloned.colorSpace = THREE.SRGBColorSpace;
    cloned.wrapS = THREE.MirroredRepeatWrapping;
    cloned.wrapT = THREE.ClampToEdgeWrapping;
    cloned.repeat.set(2, 1);
    cloned.needsUpdate = true;
    return cloned;
  }, [baseTexture]);

  return (
    <group>
      <mesh scale={[-1, 1, 1]} rotation={[0, Math.PI * 0.5, 0]}>
        <cylinderGeometry args={[6.4, 6.4, 7.6, 64, 1, true]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 3.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.5, 48]} />
        <meshBasicMaterial color="#1d1a17" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -3.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.5, 48]} />
        <meshBasicMaterial color="#161412" side={THREE.DoubleSide} />
      </mesh>

      {room.hotspots.map((spot) => {
        const isOpen = activeHotspotId === spot.id;
        const isPortal = spot.targetRoomIndex !== undefined;

        return (
          <Html
            key={spot.id}
            position={spot.position}
            center
            distanceFactor={6}
            zIndexRange={[20, 0]}
          >
            <div className="relative flex flex-col items-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (isPortal && spot.targetRoomIndex !== undefined) {
                    onSelectHotspot(null);
                    onChangeRoom(spot.targetRoomIndex);
                  } else {
                    onSelectHotspot(isOpen ? null : spot.id);
                  }
                }}
                aria-label={spot.title[locale]}
                className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 cursor-pointer ${
                  isPortal
                    ? "border-sand bg-bronze/90 text-travertine shadow-[0_0_24px_rgba(166,124,82,0.8)] hover:scale-110"
                    : isOpen
                      ? "border-bronze-light bg-espresso text-bronze-light scale-110"
                      : "border-travertine/70 bg-espresso/75 text-travertine backdrop-blur-md hover:border-bronze-light hover:scale-110"
                }`}
              >
                <span className="absolute inset-0 animate-ping rounded-full bg-bronze-light/40" />
                {isPortal ? (
                  <ArchArrowUpRight className="relative h-4 w-4" />
                ) : (
                  <span className="relative h-2 w-2 rounded-full bg-bronze-light" />
                )}
              </button>

              {isPortal ? (
                <span className="mt-1.5 whitespace-nowrap bg-espresso/85 px-3 py-1 text-[11px] font-medium text-sand backdrop-blur-md">
                  {spot.title[locale]}
                </span>
              ) : isOpen ? (
                <div
                  dir={locale === "ar" ? "rtl" : "ltr"}
                  className="mt-2.5 w-60 border border-bronze/40 bg-espresso/92 p-4 text-start text-travertine shadow-2xl backdrop-blur-xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-editorial text-lg leading-snug text-sand">
                      {spot.title[locale]}
                    </h4>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectHotspot(null);
                      }}
                      className="text-travertine/55 hover:text-travertine cursor-pointer"
                    >
                      <ArchCloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-travertine/75">
                    {spot.detail[locale]}
                  </p>
                </div>
              ) : null}
            </div>
          </Html>
        );
      })}
    </group>
  );
}

/**
 * EXPANDING / RECEDING ARCHITECTURAL 360° CHAMBER
 * Mirrors the Hero's physical depth language:
 * - Entering from Travertine Philosophy: Framed portal smoothly EXPANDS to 100% full-bleed viewport
 * - Exiting into Horizontal Residences: Full-bleed chamber RECEDES gracefully back into Travertine stone
 * Zero boxy SaaS chrome — pure cinema & spatial silence.
 */
export default function SpatialShowcase360() {
  const { locale, isArabic } = useLanguage();

  const [isActive, setIsActive] = useState(false);
  const [roomIndex, setRoomIndex] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [fov, setFov] = useState(62);

  const sectionRef = useRef<HTMLElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const coverImageRef = useRef<HTMLDivElement>(null);

  const currentRoom = SPATIAL_ROOMS[roomIndex] ?? SPATIAL_ROOMS[0];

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
          },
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
          },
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
            },
          );
        }
      }, sectionRef);

      return () => ctx.revert();
    },
    { scope: sectionRef },
  );

  const handleRoomSwitch = (idx: number) => {
    setRoomIndex(idx);
    setActiveHotspotId(null);
  };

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
            VIEWPORT: PURE ARCHITECTURAL COVER <-> LIVE 360° THREE.JS CHAMBER
            ================================================================ */}
        {!isActive ? (
          <div className="relative h-full w-full overflow-hidden">
            <div
              ref={coverImageRef}
              className="absolute inset-0 h-full w-full will-change-transform"
            >
              <Image
                key={currentRoom.id}
                src={currentRoom.image}
                alt={currentRoom.name[locale]}
                fill
                sizes="100vw"
                className="object-cover brightness-[0.68] transition-opacity duration-700"
              />
            </div>

            {/* Quiet Luxury Espresso Depth Vignette */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-espresso/60 via-espresso/15 to-espresso/80" />

            {/* Sculpted Minimalist Center Stage — ONE pure poetic prompt + ONE Magnetic 360° Orb */}
            <div className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center">
              <p
                className={`text-[11px] font-medium text-bronze-light ${
                  isArabic ? "tracking-normal text-xs" : "tracking-[0.3em] uppercase"
                }`}
              >
                {isArabic ? "معاينة مكانية حية · 360°" : "LIVE 360° WALKTHROUGH"}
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

              <div className="mt-10">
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
          <div className="relative h-full w-full cursor-grab active:cursor-grabbing">
            <Canvas
              camera={{ position: [0, 0, 0.1], fov }}
              dpr={[1, 1.75]}
              gl={{ antialias: true, powerPreference: "high-performance" }}
              onPointerMissed={() => setActiveHotspotId(null)}
            >
              <CameraFovController fov={fov} />
              <OrbitControls
                enableZoom={false}
                enablePan={false}
                enableDamping
                dampingFactor={0.07}
                rotateSpeed={-0.45}
                minPolarAngle={Math.PI * 0.34}
                maxPolarAngle={Math.PI * 0.66}
              />
              <Suspense fallback={null}>
                <PanoramaCylinder
                  room={currentRoom}
                  locale={locale}
                  activeHotspotId={activeHotspotId}
                  onSelectHotspot={setActiveHotspotId}
                  onChangeRoom={handleRoomSwitch}
                />
              </Suspense>
            </Canvas>

            {/* Minimal Floating Controls When Active */}
            <div className="pointer-events-none absolute inset-x-6 top-6 z-30 flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2.5 bg-espresso/75 px-4 py-2 text-xs text-travertine backdrop-blur-md border border-travertine/15">
                <ArchPan360Icon className="h-4 w-4 text-bronze-light" />
                <span>
                  {isArabic ? "اسحب للاستكشاف 360°" : "Drag to Look Around"}
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFov((f) => Math.max(46, f - 6))}
                  aria-label="Zoom In"
                  className="inline-flex h-9 w-9 items-center justify-center border border-travertine/20 bg-espresso/75 text-travertine backdrop-blur-md transition hover:border-bronze cursor-pointer"
                >
                  <ArchPlusIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFov((f) => Math.min(76, f + 6))}
                  aria-label="Zoom Out"
                  className="inline-flex h-9 w-9 items-center justify-center border border-travertine/20 bg-espresso/75 text-travertine backdrop-blur-md transition hover:border-bronze cursor-pointer"
                >
                  <ArchMinusIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsActive(false);
                    setActiveHotspotId(null);
                  }}
                  aria-label="Exit 360 Preview"
                  className="inline-flex h-9 w-9 items-center justify-center border border-travertine/20 bg-espresso/75 text-travertine backdrop-blur-md transition hover:bg-bronze hover:border-bronze cursor-pointer"
                >
                  <ArchCloseIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            WHISPER-THIN BOTTOM ARCHITECTURAL ROOM INDEX (Zero Boxes!)
            ================================================================ */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 border-t border-travertine/12 bg-gradient-to-t from-espresso/85 via-espresso/45 to-transparent px-6 md:px-12 py-5">
          <div className="container mx-auto flex flex-wrap items-center justify-between gap-6">
            {/* Minimal Hairline Room Switcher */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-6 sm:gap-10">
              {SPATIAL_ROOMS.map((room, idx) => {
                const selected = idx === roomIndex;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => handleRoomSwitch(idx)}
                    className={`group relative pb-1.5 text-start transition-colors cursor-pointer ${
                      selected
                        ? "text-travertine"
                        : "text-travertine/45 hover:text-travertine/80"
                    }`}
                  >
                    <span className="font-mono text-[10px] text-bronze-light me-2">
                      {room.index}
                    </span>
                    <span className="font-editorial text-lg sm:text-xl">
                      {room.name[locale]}
                    </span>
                    <span
                      className={`absolute bottom-0 inset-x-0 h-px bg-bronze-light transition-transform duration-500 origin-left rtl:origin-right ${
                        selected ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Discreet Direct Full 8K Tour Link */}
            <Link
              href="http://localhost:3002/realViewWeb/FAC-00005/PLA-00044"
              className="pointer-events-auto inline-flex items-center gap-2 text-xs text-sand/85 transition-colors hover:text-bronze-light"
            >
              <span
                className={
                  isArabic ? "tracking-normal text-sm" : "tracking-[0.2em] uppercase"
                }
              >
                {isArabic ? "الجولة الكاملة 8K" : "Full 8K Tour"}
              </span>
              <ArchArrowUpRight className="h-4 w-4 text-bronze-light" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
