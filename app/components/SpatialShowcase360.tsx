"use client";

import { Suspense, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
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
  ArchZenithStarIcon,
} from "./ui/ArchitecturalIcons";
import { useLanguage } from "../context/LanguageContext";
import Magnetic from "./ui/Magnetic";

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
    name: { en: "Arrival Gallery", ar: "بهو الاستقبال المعماري" },
    enclave: { en: "Qasr Al-Manara · Emirates Hills", ar: "قصر المنارة · إيميريتس هيلز" },
    image: "/featured-properties/ai-generated-modern-styled-entryway.jpg",
    hotspots: [
      {
        id: "chandelier",
        position: [0.4, 1.35, -4.6],
        title: { en: "Sculptural Atelier Lighting", ar: "إضاءة أتيليه نحتية" },
        detail: {
          en: "Hand-blown alabaster & burnished bronze luminaire with KNX circadian dimming.",
          ar: "ثريا ألاباستر منفوخة يدوياً مع برونز مصقول ونظام تعتيم ذكي KNX.",
        },
      },
      {
        id: "staircase",
        position: [3.2, -0.2, -3.5],
        title: { en: "Cantilevered Smoked Oak", ar: "درج بلوط مدخّن معلق" },
        detail: {
          en: "Floating architectural treads paired with frameless low-iron structural glass.",
          ar: "درجات معمارية عائمة مع حاجز زجاجي صافي بدون إطارات.",
        },
      },
      {
        id: "portal-salon",
        position: [-2.6, -0.5, -4.1],
        title: { en: "Step into Twilight Salon", ar: "انتقل إلى مجلس المساء" },
        detail: {
          en: "Enter the private evening reception room.",
          ar: "استكشف صالة الاستقبال المسائية الخاصة.",
        },
        targetRoomIndex: 1,
      },
    ],
  },
  {
    id: "twilight-salon",
    index: "02",
    name: { en: "Twilight Salon", ar: "مجلس المساء الخاص" },
    enclave: { en: "Burj Horizon · Downtown Dubai", ar: "أفق برج خليفة · داون تاون" },
    image:
      "/featured-properties/3d-room-interior-with-classic-design-furniture.jpg",
    hotspots: [
      {
        id: "bronze-ring-light",
        position: [0.1, 1.45, -4.6],
        title: { en: "Bespoke Bronze Halo", ar: "ثريا الهالة البرونزية" },
        detail: {
          en: "Custom architectural ribbon chandelier finished in brushed champagne bronze.",
          ar: "تصميم مخصص بلمسات البرونز الشامبانيا المصقول وإضاءة دافئة.",
        },
      },
      {
        id: "drapery",
        position: [-2.1, 0.25, -4.3],
        title: { en: "Acoustic Glazing & Silk Drapery", ar: "زجاج عازل وستائر حريرية" },
        detail: {
          en: "Triple-glazed sound-insulated panes engineered for quiet downtown elevation.",
          ar: "زجاج ثلاثي عازل للصوت والحرارة لهدوء تام في قلب داون تاون دبي.",
        },
      },
      {
        id: "portal-terrace",
        position: [3.1, -0.35, -3.6],
        title: { en: "Step into Limestone Pavilion", ar: "انتقل إلى جناح الترافرتين" },
        detail: {
          en: "Continue to the sunlit double-height dining pavilion.",
          ar: "تابع الجولة إلى الصالة المشمسة ذات الارتفاع المزدوج.",
        },
        targetRoomIndex: 2,
      },
    ],
  },
  {
    id: "limestone-pavilion",
    index: "03",
    name: { en: "Limestone Pavilion", ar: "جناح الحجر الجيري" },
    enclave: { en: "Hills View Villa · Dubai Hills", ar: "فيلا الحجر الجيري · دبي هيلز" },
    image: "/featured-properties/2.jpg",
    hotspots: [
      {
        id: "double-height",
        position: [1.4, 1.15, -4.5],
        title: { en: "Double-Height Timber & Stone", ar: "ارتفاع مزدوج بالخشب والحجر" },
        detail: {
          en: "7.2-meter interior volume clad in European oak and vein-cut travertine.",
          ar: "ارتفاع داخلي 7.2 متر مكسو بالبلوط الأوروبي وحجر الترافرتين الطبيعي.",
        },
      },
      {
        id: "glazing",
        position: [3.6, -0.1, -3.1],
        title: { en: "Panoramic Terrace Glazing", ar: "واجهات زجاجية بانورامية" },
        detail: {
          en: "Motorized floor-to-ceiling sliders opening seamlessly onto golf fairways.",
          ar: "أبواب زجاجية آلية تمتد من الأرض للسقف وتفتح مباشرة على مسطحات الجولف.",
        },
      },
      {
        id: "portal-gallery",
        position: [-2.8, -0.4, -4.0],
        title: { en: "Return to Arrival Gallery", ar: "العودة لبهو الاستقبال" },
        detail: {
          en: "Step back into the main sculptural foyer.",
          ar: "العودة إلى بهو الاستقبال النحتي الرئيسي.",
        },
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
    // Mirrored horizontal wrap creates a smooth, seam-free 360° panoramic chamber
    cloned.wrapS = THREE.MirroredRepeatWrapping;
    cloned.wrapT = THREE.ClampToEdgeWrapping;
    cloned.repeat.set(2, 1);
    cloned.needsUpdate = true;
    return cloned;
  }, [baseTexture]);

  return (
    <group>
      {/* Seamless Inverted 360° Architectural Panorama Chamber */}
      <mesh scale={[-1, 1, 1]} rotation={[0, Math.PI * 0.5, 0]}>
        <cylinderGeometry args={[6.4, 6.4, 7.6, 64, 1, true]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} />
      </mesh>

      {/* Subtle architectural cap & floor grounding in warm Espresso */}
      <mesh position={[0, 3.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.5, 48]} />
        <meshBasicMaterial color="#1d1a17" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -3.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.5, 48]} />
        <meshBasicMaterial color="#161412" side={THREE.DoubleSide} />
      </mesh>

      {/* 3D Anchored Architectural Info & Room-Portal Hotspots */}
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
                className={`group relative flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 cursor-pointer ${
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

              {/* Compact label for room portal or expanded card for info hotspot */}
              {isPortal ? (
                <span className="mt-1.5 whitespace-nowrap rounded-full border border-travertine/20 bg-espresso/85 px-3 py-1 text-[11px] font-medium text-sand backdrop-blur-md shadow-lg">
                  {spot.title[locale]}
                </span>
              ) : isOpen ? (
                <div
                  dir={locale === "ar" ? "rtl" : "ltr"}
                  className="mt-2.5 w-60 rounded-2xl border border-bronze/40 bg-espresso/92 p-4 text-start text-travertine shadow-2xl backdrop-blur-xl"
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
                      className="text-travertine/50 hover:text-travertine cursor-pointer"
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

export default function SpatialShowcase360() {
  const { locale, isArabic } = useLanguage();

  // Mobile-friendly Lazy Load: Three.js WebGL sphere only mounts after explicit user click
  const [isActive, setIsActive] = useState(false);
  const [roomIndex, setRoomIndex] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [fov, setFov] = useState(62);

  const currentRoom = SPATIAL_ROOMS[roomIndex] ?? SPATIAL_ROOMS[0];

  const handleRoomSwitch = (idx: number) => {
    setRoomIndex(idx);
    setActiveHotspotId(null);
  };

  return (
    <section
      id="spatial-showcase"
      className="relative w-full bg-travertine py-10 md:py-16 text-espresso"
    >
      <div className="container mx-auto px-5 md:px-8">
        {/* Sculptural Espresso Container Inside 60% Travertine Canvas */}
        <div className="relative overflow-hidden rounded-[28px] md:rounded-[36px] bg-espresso text-travertine shadow-[0_32px_90px_-30px_rgba(22,20,18,0.4)]">
          {/* Header Bar */}
          <div className="relative z-20 flex flex-col gap-5 border-b border-travertine/10 px-6 py-7 md:flex-row md:items-end md:justify-between md:px-10">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-3 text-xs text-bronze-light">
                <span className="h-px w-8 bg-bronze" />
                <span
                  className={
                    isArabic
                      ? "tracking-normal text-sm font-medium"
                      : "tracking-[0.24em] uppercase font-medium"
                  }
                >
                  {isArabic
                    ? "تجربة مكانية تفاعلية · 360°"
                    : "INTERACTIVE 360° SPATIAL PREVIEW"}
                </span>
              </div>

              <h2 className="font-editorial mt-3 text-3xl sm:text-4xl md:text-5xl font-light text-travertine leading-tight">
                {isArabic
                  ? "ادخل المسكن قبل زيارتك الأولى."
                  : "Step Inside Before You Arrive."}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="http://localhost:3002/realViewWeb/FAC-00005/PLA-00044"
                className={`inline-flex items-center gap-2 rounded-full border border-bronze/50 bg-bronze/15 px-5 py-2.5 text-xs font-medium text-sand transition-colors hover:bg-bronze hover:text-travertine ${
                  isArabic ? "tracking-normal text-sm" : "tracking-[0.14em] uppercase"
                }`}
              >
                <Spatial360Icon className="h-4 w-4" />
                <span>
                  {isArabic ? "الجولة الكاملة بدقة 8K" : "Full 8K Spatial Tour"}
                </span>
                <ArchArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Interactive 360° Stage Viewport */}
          <div className="relative h-[460px] sm:h-[540px] md:h-[600px] w-full overflow-hidden bg-espresso">
            {!isActive ? (
              /* ============================================================
                 LAZY-LOAD ARCHITECTURAL COVER (Zero GPU cost until user clicks)
                 ============================================================ */
              <div className="relative h-full w-full">
                <Image
                  src={currentRoom.image}
                  alt={currentRoom.name[locale]}
                  fill
                  sizes="100vw"
                  className="object-cover scale-[1.03] brightness-[0.72] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/30 to-espresso/40" />

                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  <Magnetic strength={0.3}>
                    <button
                      type="button"
                      onClick={() => setIsActive(true)}
                      className="group relative flex h-36 w-36 sm:h-40 sm:w-40 flex-col items-center justify-center rounded-full border border-bronze-light/60 bg-espresso/65 text-travertine backdrop-blur-md transition-all duration-500 hover:border-bronze hover:bg-bronze shadow-[0_24px_70px_-15px_rgba(22,20,18,0.85)] cursor-pointer"
                    >
                      <svg
                        className="pointer-events-none absolute -inset-2.5 h-[calc(100%+20px)] w-[calc(100%+20px)] animate-[spin_24s_linear_infinite]"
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
                          strokeDasharray="4 8"
                          strokeOpacity="0.7"
                        />
                      </svg>
                      <Spatial360Icon className="h-6 w-6 text-bronze-light transition-transform duration-500 group-hover:rotate-90 group-hover:text-travertine" />
                      <span
                        className={`mt-2 text-[10px] text-travertine/80 group-hover:text-travertine ${
                          isArabic
                            ? "tracking-normal text-xs"
                            : "tracking-[0.2em] uppercase"
                        }`}
                      >
                        {isArabic ? "ابدأ الآن" : "Launch"}
                      </span>
                      <span className="font-editorial text-xl text-sand group-hover:text-travertine">
                        {isArabic ? "معاينة 360°" : "360° View"}
                      </span>
                    </button>
                  </Magnetic>

                  <p className="mt-6 max-w-md text-xs sm:text-sm text-travertine/75">
                    {isArabic
                      ? "اسحب لاستكشاف الغرف بزاوية 360° واضغط على النقاط البرونزية لمعرفة تفاصيل المواد والتصميم."
                      : "Drag to look around in 360°, step between architectural rooms, and tap bronze hotspots to inspect materials."}
                  </p>
                </div>
              </div>
            ) : (
              /* ============================================================
                 LIVE INTERACTIVE THREE.JS 360° PANORAMA VIEWER
                 ============================================================ */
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

                {/* Top Interactive HUD Overlay */}
                <div className="pointer-events-none absolute inset-x-5 top-5 z-30 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-travertine/18 bg-espresso/75 px-4 py-2 text-xs text-travertine backdrop-blur-md">
                    <ArchPan360Icon className="h-4 w-4 text-bronze-light" />
                    <span>
                      {isArabic
                        ? "اسحب للاستكشاف 360° · اضغط النقاط"
                        : "Drag to Look 360° · Tap Hotspots"}
                    </span>
                  </div>

                  <div className="pointer-events-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFov((f) => Math.max(46, f - 6))}
                      aria-label="Zoom In"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-travertine/20 bg-espresso/75 text-travertine backdrop-blur-md transition hover:border-bronze hover:text-bronze-light cursor-pointer"
                    >
                      <ArchPlusIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFov((f) => Math.min(76, f + 6))}
                      aria-label="Zoom Out"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-travertine/20 bg-espresso/75 text-travertine backdrop-blur-md transition hover:border-bronze hover:text-bronze-light cursor-pointer"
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
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-travertine/20 bg-espresso/75 text-travertine backdrop-blur-md transition hover:border-bronze hover:bg-bronze cursor-pointer"
                    >
                      <ArchCloseIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Room Navigation Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-travertine/10 border-t border-travertine/10 bg-espresso-soft/65">
            {SPATIAL_ROOMS.map((room, idx) => {
              const selected = idx === roomIndex;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => handleRoomSwitch(idx)}
                  className={`group flex items-center justify-between gap-4 px-6 py-4 text-start transition-colors cursor-pointer ${
                    selected
                      ? "bg-bronze/15 text-travertine"
                      : "text-travertine/55 hover:bg-travertine/[0.03] hover:text-travertine"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="font-mono text-bronze-light">
                        {room.index}
                      </span>
                      <span className="truncate text-travertine/50">
                        {room.enclave[locale]}
                      </span>
                    </div>
                    <p className="font-editorial mt-0.5 truncate text-xl text-sand">
                      {room.name[locale]}
                    </p>
                  </div>

                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      selected
                        ? "border-bronze-light bg-bronze text-travertine"
                        : "border-travertine/15 text-travertine/40 group-hover:border-bronze-light/60"
                    }`}
                  >
                    <ArchZenithStarIcon className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
