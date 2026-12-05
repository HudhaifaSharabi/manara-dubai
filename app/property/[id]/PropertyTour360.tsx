"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  getPropertyTourManifest,
  getRoomThumbUrl,
} from "../../data/tourManifest";
import type {
  ManaraSpatialEngineHandle,
  TileStreamStats,
} from "../../components/tour/ManaraSpatialEngine";
import {
  Spatial360Icon,
  ArchPan360Icon,
  ArchPlusIcon,
  ArchMinusIcon,
  ArchArrowUpRight,
  ArchPlayIcon,
  ArchPauseIcon,
  ArchFullscreenIcon,
} from "../../components/ui/ArchitecturalIcons";
import { useLanguage } from "../../context/LanguageContext";

const ManaraSpatialEngine = dynamic(
  () => import("../../components/tour/ManaraSpatialEngine"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-espresso">
        <div className="h-10 w-10 animate-spin rounded-full border border-bronze/25 border-t-bronze-light" />
      </div>
    ),
  }
);

type PropertyTour360Props = {
  propertyId: string;
  title: string;
  tourUrl: string;
};

export default function PropertyTour360({
  propertyId,
  title,
  tourUrl,
}: PropertyTour360Props) {
  const { locale, isArabic } = useLanguage();
  const manifest = useMemo(
    () => getPropertyTourManifest(propertyId),
    [propertyId]
  );

  const [activeRoomId, setActiveRoomId] = useState(manifest.initialRoomId);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [streamStats, setStreamStats] = useState<TileStreamStats>({
    maxLoadedLevel: 0,
    targetLod: 2,
    loadedTiles: 0,
    activeDownloads: 0,
  });
  const engineRef = useRef<ManaraSpatialEngineHandle | null>(null);

  const activeRoom = useMemo(
    () =>
      manifest.rooms.find((r) => r.id === activeRoomId) ?? manifest.rooms[0],
    [manifest.rooms, activeRoomId]
  );

  const handleRoomJump = useCallback((targetRoomId: string) => {
    if (engineRef.current) {
      void engineRef.current.switchRoom(targetRoomId);
    } else {
      setActiveRoomId(targetRoomId);
    }
  }, []);

  const qualityLabel =
    streamStats.maxLoadedLevel >= 4
      ? isArabic
        ? "8K تقريب"
        : "8K ZOOM"
      : streamStats.maxLoadedLevel >= 3
        ? isArabic
          ? "دقة 4K"
          : "4K LIVE"
        : streamStats.maxLoadedLevel === 2
          ? "2K HD"
          : isArabic
            ? "تحميل حي"
            : "STREAMING";

  return (
    <div className="overflow-hidden rounded-3xl border border-espresso/12 bg-espresso text-travertine shadow-[0_32px_90px_-34px_rgba(22,20,18,0.5)]">
      {/* Embedded 6-Face Multi-Resolution Cubemap Stage */}
      <div className="relative h-[380px] sm:h-[540px] w-full">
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

        {/* Top Floating Controls */}
        <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-travertine/16 bg-espresso/82 px-3.5 py-2 text-xs text-travertine backdrop-blur-xl">
            <ArchPan360Icon className="h-4 w-4 text-bronze-light" />
            <span className="font-medium">{activeRoom.name[locale]}</span>
            <span className="h-3 w-px bg-travertine/20" />
            <span className="font-mono text-[10px] text-bronze-light">
              {qualityLabel}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoOrbit((v) => !v)}
              aria-label={isArabic ? "دوران تلقائي" : "Auto Orbit"}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium backdrop-blur-xl transition cursor-pointer ${
                autoOrbit
                  ? "border-bronze-light bg-bronze text-travertine"
                  : "border-travertine/18 bg-espresso/82 text-travertine hover:border-bronze-light"
              }`}
            >
              {autoOrbit ? (
                <ArchPauseIcon className="h-3.5 w-3.5" />
              ) : (
                <ArchPlayIcon className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isArabic ? "تلقائي" : "Orbit"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.zoomIn()}
              aria-label={isArabic ? "تكبير" : "Zoom In"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-travertine/18 bg-espresso/82 text-travertine backdrop-blur-xl transition hover:border-bronze-light cursor-pointer"
            >
              <ArchPlusIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.zoomOut()}
              aria-label={isArabic ? "تصغير" : "Zoom Out"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-travertine/18 bg-espresso/82 text-travertine backdrop-blur-xl transition hover:border-bronze-light cursor-pointer"
            >
              <ArchMinusIcon className="h-4 w-4" />
            </button>

            <Link
              href={tourUrl}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-travertine px-3.5 text-xs font-semibold text-espresso transition hover:bg-sand"
            >
              <ArchFullscreenIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isArabic ? "ملء الشاشة" : "Full Studio"}
              </span>
            </Link>
          </div>
        </div>

        {/* Bottom Subtle Floor Walking Hint */}
        <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-bronze/35 bg-espresso/78 px-4 py-1.5 text-[11px] text-sand backdrop-blur-xl">
            <Spatial360Icon className="h-3.5 w-3.5 text-bronze-light" />
            <span>
              {isArabic
                ? `تجوّل داخل ${title} · انقر على حلقات الأرضية للانتقال بين الغرف`
                : `Walk inside ${title} · Click bronze floor rings to step between rooms`}
            </span>
          </div>
        </div>
      </div>

      {/* Real Cubemap Room Filmstrip & Direct Full Studio Bar */}
      <div className="flex flex-col gap-3 border-t border-travertine/12 bg-espresso-soft px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {manifest.rooms.map((room) => {
            const selected = room.id === activeRoom.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => handleRoomJump(room.id)}
                className={`group flex shrink-0 items-center gap-2 rounded-full border pe-3.5 ps-1.5 py-1 transition cursor-pointer ${
                  selected
                    ? "border-bronze-light bg-bronze/25 text-travertine"
                    : "border-travertine/12 bg-espresso/60 text-sand/75 hover:border-bronze/50 hover:text-travertine"
                }`}
              >
                <span className="relative h-7 w-7 overflow-hidden rounded-full border border-travertine/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getRoomThumbUrl(room)}
                    alt={room.name[locale]}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="text-xs font-medium whitespace-nowrap">
                  {room.name[locale]}
                </span>
              </button>
            );
          })}
        </div>

        <Link
          href={tourUrl}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-bronze/45 bg-bronze/15 px-4 py-2 text-xs font-medium text-sand transition hover:bg-bronze hover:text-travertine"
        >
          <span>
            {isArabic ? "فتح استوديو 360° الكامل" : "Open Full 360° Studio"}
          </span>
          <ArchArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
