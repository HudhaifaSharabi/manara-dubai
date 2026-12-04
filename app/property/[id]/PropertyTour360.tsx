"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  Spatial360Icon,
  ArchPan360Icon,
  ArchPlusIcon,
  ArchMinusIcon,
  ArchCloseIcon,
  ArchArrowUpRight,
} from "../../components/ui/ArchitecturalIcons";
import { useLanguage } from "../../context/LanguageContext";

type PropertyTour360Props = {
  title: string;
  images: string[];
  tourUrl: string;
};

type RoomHotspot = {
  id: string;
  position: [number, number, number];
  title: { en: string; ar: string };
  detail: { en: string; ar: string };
  nextRoomIdx?: number;
};

function CameraFovSync({ fov }: { fov: number }) {
  useFrame((state) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    if ("fov" in cam && Math.abs(cam.fov - fov) > 0.05) {
      cam.fov = THREE.MathUtils.lerp(cam.fov, fov, 0.14);
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

function PanoramaRoomMesh({
  image,
  unfurnishedMode,
  hotspots,
  locale,
  activeSpotId,
  onSelectSpot,
  onJumpRoom,
}: {
  image: string;
  unfurnishedMode: boolean;
  hotspots: RoomHotspot[];
  locale: "en" | "ar";
  activeSpotId: string | null;
  onSelectSpot: (id: string | null) => void;
  onJumpRoom: (idx: number) => void;
}) {
  const baseTexture = useTexture(image);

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
        <meshBasicMaterial
          map={texture}
          side={THREE.BackSide}
          color={unfurnishedMode ? "#d8d1c5" : "#ffffff"}
        />
      </mesh>

      <mesh position={[0, 3.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.5, 48]} />
        <meshBasicMaterial color="#1d1a17" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -3.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.5, 48]} />
        <meshBasicMaterial color="#161412" side={THREE.DoubleSide} />
      </mesh>

      {hotspots.map((spot) => {
        const isPortal = spot.nextRoomIdx !== undefined;
        const isOpen = activeSpotId === spot.id;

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
                  if (isPortal && spot.nextRoomIdx !== undefined) {
                    onSelectSpot(null);
                    onJumpRoom(spot.nextRoomIdx);
                  } else {
                    onSelectSpot(isOpen ? null : spot.id);
                  }
                }}
                aria-label={spot.title[locale]}
                className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 cursor-pointer ${
                  isPortal
                    ? "border-sand bg-bronze/90 text-travertine shadow-[0_0_22px_rgba(166,124,82,0.85)] hover:scale-110"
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
                        onSelectSpot(null);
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

export default function PropertyTour360({
  title,
  images,
  tourUrl,
}: PropertyTour360Props) {
  const { locale, isArabic } = useLanguage();
  const [roomIdx, setRoomIdx] = useState(0);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const [fov, setFov] = useState(62);
  const [unfurnishedMode, setUnfurnishedMode] = useState(false);

  const roomImages = images.slice(0, 3);
  const rooms = [
    {
      name: { en: "Main Living Space", ar: "الصالة الرئيسية" },
      image: roomImages[0] ?? images[0],
      hotspots: [
        {
          id: "glass",
          position: [2.8, 0.35, -4.1] as [number, number, number],
          title: { en: "Soundproof Panoramic Glass", ar: "زجاج بانورامي عازل للصوت" },
          detail: {
            en: "Floor-to-ceiling low-iron glass keeps the interior quiet and filled with daylight.",
            ar: "نوافذ ممتدة من الأرض إلى السقف تعزل الصوت والحرارة وتمنح إضاءة طبيعية طوال اليوم.",
          },
        },
        {
          id: "flooring",
          position: [-1.4, -1.2, -4.4] as [number, number, number],
          title: { en: "Natural Italian Stone", ar: "أرضيات حجر طبيعي إيطالي" },
          detail: {
            en: "Honed travertine slabs cut to large architectural formats for seamless flow.",
            ar: "ألواح ترافرتين طبيعي بمقاسات كبيرة وملمس هادئ عالي الجودة.",
          },
        },
        ...(roomImages.length > 1
          ? [
              {
                id: "to-room-2",
                position: [-3.1, -0.3, -3.7] as [number, number, number],
                title: { en: "Next Room", ar: "الغرفة التالية" },
                detail: { en: "", ar: "" },
                nextRoomIdx: 1,
              },
            ]
          : []),
      ],
    },
    ...(roomImages[1]
      ? [
          {
            name: { en: "Private Lounge & Suite", ar: "الجناح والمجلس الخاص" },
            image: roomImages[1],
            hotspots: [
              {
                id: "lighting",
                position: [0.3, 1.3, -4.6] as [number, number, number],
                title: { en: "Smart Dimming Lighting", ar: "إضاءة ذكية قابلة للتحكم" },
                detail: {
                  en: "Adjust room lighting scenes from warm evening to bright daytime with one tap.",
                  ar: "تحكم كامل بمشاهد الإضاءة من الهاتف بضغطة زر واحدة.",
                },
              },
              {
                id: "to-room-3",
                position: [3.0, -0.35, -3.8] as [number, number, number],
                title: {
                  en: roomImages[2] ? "Next Space" : "Back to Living",
                  ar: roomImages[2] ? "المساحة التالية" : "العودة للصالة",
                },
                detail: { en: "", ar: "" },
                nextRoomIdx: roomImages[2] ? 2 : 0,
              },
            ],
          },
        ]
      : []),
    ...(roomImages[2]
      ? [
          {
            name: { en: "Terrace & Dining View", ar: "التراس ومنطقة الطعام" },
            image: roomImages[2],
            hotspots: [
              {
                id: "finish",
                position: [1.2, 0.4, -4.6] as [number, number, number],
                title: { en: "Bespoke Joinery", ar: "أعمال خشب وبرونز مصممة خصيصاً" },
                detail: {
                  en: "Hand-finished smoked oak and brushed bronze hardware throughout.",
                  ar: "تشطيبات من خشب البلوط المدخّن وإكسسوارات البرونز المصقول.",
                },
              },
              {
                id: "back-room-1",
                position: [-2.8, -0.4, -4.0] as [number, number, number],
                title: { en: "Back to Living Space", ar: "العودة للصالة الرئيسية" },
                detail: { en: "", ar: "" },
                nextRoomIdx: 0,
              },
            ],
          },
        ]
      : []),
  ];

  const currentRoom = rooms[roomIdx] ?? rooms[0];

  return (
    <div className="overflow-hidden rounded-3xl border border-espresso/15 bg-espresso text-travertine shadow-[0_28px_80px_-28px_rgba(22,20,18,0.4)]">
      {/* Interactive 360° Viewport */}
      <div className="relative h-[440px] sm:h-[520px] w-full cursor-grab active:cursor-grabbing">
        <Canvas
          camera={{ position: [0, 0, 0.1], fov }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onPointerMissed={() => setActiveSpotId(null)}
        >
          <CameraFovSync fov={fov} />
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
            <PanoramaRoomMesh
              image={currentRoom.image}
              unfurnishedMode={unfurnishedMode}
              hotspots={currentRoom.hotspots}
              locale={locale}
              activeSpotId={activeSpotId}
              onSelectSpot={setActiveSpotId}
              onJumpRoom={(idx) => {
                setRoomIdx(idx);
                setActiveSpotId(null);
              }}
            />
          </Suspense>
        </Canvas>

        {/* Top Bar: Drag Hint + Furnished Toggle + Zoom Controls */}
        <div className="pointer-events-none absolute inset-x-4 top-4 z-30 flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-travertine/20 bg-espresso/75 px-3.5 py-1.5 text-xs text-travertine backdrop-blur-md">
            <ArchPan360Icon className="h-4 w-4 text-bronze-light" />
            <span>
              {isArabic ? "اسحب للاستكشاف 360°" : "Drag to look around 360°"}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {/* Furnished / Minimalist Tone Toggle */}
            <button
              type="button"
              onClick={() => setUnfurnishedMode((prev) => !prev)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition cursor-pointer ${
                unfurnishedMode
                  ? "border-bronze bg-bronze text-travertine"
                  : "border-travertine/25 bg-espresso/75 text-travertine hover:border-bronze-light"
              }`}
            >
              {unfurnishedMode
                ? isArabic
                  ? "الوضع المعماري الفاتح"
                  : "Architectural View"
                : isArabic
                  ? "الوضع المفروش"
                  : "Furnished View"}
            </button>

            <button
              type="button"
              onClick={() => setFov((f) => Math.max(46, f - 6))}
              aria-label="Zoom In"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-travertine/25 bg-espresso/75 text-travertine backdrop-blur-md hover:border-bronze cursor-pointer"
            >
              <ArchPlusIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setFov((f) => Math.min(76, f + 6))}
              aria-label="Zoom Out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-travertine/25 bg-espresso/75 text-travertine backdrop-blur-md hover:border-bronze cursor-pointer"
            >
              <ArchMinusIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Room Switcher + Full External 8K Tour Link */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-travertine/12 bg-espresso-soft/75 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {rooms.map((room, idx) => (
            <button
              key={room.name.en}
              type="button"
              onClick={() => {
                setRoomIdx(idx);
                setActiveSpotId(null);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                roomIdx === idx
                  ? "bg-bronze text-travertine"
                  : "border border-travertine/15 text-travertine/65 hover:border-bronze-light hover:text-travertine"
              }`}
            >
              0{idx + 1} · {room.name[locale]}
            </button>
          ))}
        </div>

        <Link
          href={tourUrl}
          aria-label={`Full 360 tour for ${title}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sand transition hover:text-bronze-light"
        >
          <Spatial360Icon className="h-4 w-4 text-bronze-light" />
          <span>{isArabic ? "فتح الجولة الكاملة 8K" : "Open Full 8K Tour"}</span>
          <ArchArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
