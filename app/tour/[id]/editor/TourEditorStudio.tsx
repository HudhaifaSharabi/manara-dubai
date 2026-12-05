"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { properties, type Property } from "../../../data/properties";
import {
  getPropertyTourManifest,
  getRoomThumbUrl,
  getThumbUrlForTilePath,
  resolveRoomTilePath,
  type TourFurnitureItem,
  type TourPortalHotspot,
  type TourRoomNode,
  type TourStyleVariant,
} from "../../../data/tourManifest";
import { useLanguage } from "../../../context/LanguageContext";
import ManaraLogo from "../../../components/brand/ManaraLogo";
import {
  DEFAULT_FLOOR_Y,
  type ManaraSpatialEngineHandle,
} from "../../../components/tour/ManaraSpatialEngine";
import type { TileCatalogNode } from "../../../api/tiles/catalog/route";
import {
  ArchAddPinIcon,
  ArchArrowUpRight,
  ArchCheckIcon,
  ArchCopyIcon,
  ArchCursorPinIcon,
  ArchFolderIcon,
  ArchFurnitureIcon,
  ArchPaletteIcon,
  ArchResetIcon,
  ArchSaveIcon,
  ArchSlidersIcon,
  ArchTrashIcon,
  LanguageMeridianIcon,
} from "../../../components/ui/ArchitecturalIcons";

const ManaraSpatialEngine = dynamic(
  () => import("../../../components/tour/ManaraSpatialEngine"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-espresso">
        <div className="h-10 w-10 animate-spin rounded-full border border-bronze/25 border-t-bronze-light" />
      </div>
    ),
  }
);

type EditorTab = "portals" | "furniture" | "styles";

type TourEditorStudioProps = {
  property: Property;
};

/**
 * Dedicated Standalone 360° Spatial Authoring Studio (/tour/[id]/editor).
 * Completely separated from the public buyer viewer (/tour/[id]).
 */
export default function TourEditorStudio({ property }: TourEditorStudioProps) {
  const { locale, isArabic, toggleLocale } = useLanguage();

  const defaultManifest = useMemo(
    () => getPropertyTourManifest(property.id),
    [property.id]
  );
  const storageKey = `manara.tour.overrides.${property.id}`;

  const [rooms, setRooms] = useState<TourRoomNode[]>(defaultManifest.rooms);
  const [activeRoomId, setActiveRoomId] = useState<string>(
    defaultManifest.initialRoomId
  );
  const [previewTileOverride, setPreviewTileOverride] = useState<string | null>(
    null
  );

  const [activeTab, setActiveTab] = useState<EditorTab>("portals");
  const [placementMode, setPlacementMode] = useState(false);
  const [furniturePlacementMode, setFurniturePlacementMode] = useState(false);

  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    null
  );
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(
    null
  );
  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);

  const [tileCatalog, setTileCatalog] = useState<TileCatalogNode[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  const engineRef = useRef<ManaraSpatialEngineHandle | null>(null);

  // Load saved overrides on mount
  useEffect(() => {
    let cancelled = false;
    const loadOverrides = async () => {
      try {
        const res = await fetch(
          `/api/tour-config?propertyId=${encodeURIComponent(property.id)}`
        );
        if (res.ok) {
          const data = (await res.json()) as { rooms?: TourRoomNode[] | null };
          if (!cancelled && Array.isArray(data.rooms) && data.rooms.length > 0) {
            setRooms(data.rooms);
            return;
          }
        }
      } catch {}
      try {
        const raw = localStorage.getItem(storageKey);
        if (!cancelled && raw) {
          const parsed = JSON.parse(raw) as TourRoomNode[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setRooms(parsed);
          }
        }
      } catch {}
    };
    void loadOverrides();
    return () => {
      cancelled = true;
    };
  }, [property.id, storageKey]);

  // Load live /public/tiles catalog from disk
  useEffect(() => {
    let cancelled = false;
    fetch("/api/tiles/catalog")
      .then((res) => res.json())
      .then((data: { nodes?: TileCatalogNode[] }) => {
        if (!cancelled && Array.isArray(data.nodes)) {
          setTileCatalog(data.nodes);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setCatalogLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeRoomIndex = useMemo(() => {
    const idx = rooms.findIndex((r) => r.id === activeRoomId);
    return idx >= 0 ? idx : 0;
  }, [rooms, activeRoomId]);

  const activeRoom = rooms[activeRoomIndex] ?? rooms[0];

  const selectedHotspot = useMemo(
    () => activeRoom.hotspots.find((h) => h.id === selectedHotspotId) ?? null,
    [activeRoom.hotspots, selectedHotspotId]
  );

  const selectedFurniture = useMemo(
    () =>
      activeRoom.furnitureItems?.find((f) => f.id === selectedFurnitureId) ??
      null,
    [activeRoom.furnitureItems, selectedFurnitureId]
  );

  const selectedStyle = useMemo(
    () =>
      activeRoom.styleVariants?.find((s) => s.id === selectedStyleId) ?? null,
    [activeRoom.styleVariants, selectedStyleId]
  );

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) {
      const preferredPrefix = `${activeRoom.facilitiesId}/${activeRoom.placeId}`.toLowerCase();
      return [...tileCatalog]
        .sort((a, b) => {
          const aMatch = a.tilePath.toLowerCase().startsWith(preferredPrefix)
            ? 0
            : 1;
          const bMatch = b.tilePath.toLowerCase().startsWith(preferredPrefix)
            ? 0
            : 1;
          return aMatch - bMatch || a.tilePath.localeCompare(b.tilePath);
        })
        .slice(0, 50);
    }
    return tileCatalog
      .filter((n) => n.tilePath.toLowerCase().includes(q))
      .slice(0, 50);
  }, [tileCatalog, catalogSearch, activeRoom.facilitiesId, activeRoom.placeId]);

  const mutateActiveRoom = useCallback(
    (updater: (room: TourRoomNode) => TourRoomNode) => {
      setRooms((prev) =>
        prev.map((r) => (r.id === activeRoom.id ? updater(r) : r))
      );
      setHasUnsavedChanges(true);
    },
    [activeRoom.id]
  );

  const handleSwitchRoom = useCallback((roomId: string) => {
    setPreviewTileOverride(null);
    setSelectedHotspotId(null);
    setSelectedFurnitureId(null);
    setSelectedStyleId(null);
    setPlacementMode(false);
    setFurniturePlacementMode(false);
    setActiveRoomId(roomId);
  }, []);

  // =========================================================================
  // TAB 1: FLOOR PORTAL MUTATIONS
  // =========================================================================
  const handleCreateHotspotAt = useCallback(
    (pos: [number, number, number]) => {
      const nextRoom = rooms[(activeRoomIndex + 1) % rooms.length] ?? activeRoom;
      const newId = `hs-${Date.now()}`;
      const newHotspot: TourPortalHotspot = {
        id: newId,
        target: nextRoom.id,
        targetTilePath: resolveRoomTilePath(nextRoom),
        position: [pos[0], DEFAULT_FLOOR_Y, pos[2]],
        label: { en: nextRoom.name.en, ar: nextRoom.name.ar },
      };
      mutateActiveRoom((r) => ({ ...r, hotspots: [...r.hotspots, newHotspot] }));
      setSelectedHotspotId(newId);
      setPlacementMode(false);
    },
    [rooms, activeRoomIndex, activeRoom, mutateActiveRoom]
  );

  const handleMoveHotspot = useCallback(
    (hotspotId: string, pos: [number, number, number]) => {
      mutateActiveRoom((r) => ({
        ...r,
        hotspots: r.hotspots.map((h) =>
          h.id === hotspotId ? { ...h, position: pos } : h
        ),
      }));
    },
    [mutateActiveRoom]
  );

  const handleUpdateSelectedHotspot = useCallback(
    (patch: Partial<TourPortalHotspot>) => {
      if (!selectedHotspotId) return;
      mutateActiveRoom((r) => ({
        ...r,
        hotspots: r.hotspots.map((h) =>
          h.id === selectedHotspotId ? { ...h, ...patch } : h
        ),
      }));
    },
    [selectedHotspotId, mutateActiveRoom]
  );

  const handleAssignPortalTilePath = useCallback(
    (tilePath: string) => {
      if (!selectedHotspotId) return;
      const clean = tilePath.replace(/^\/+|\/+$/g, "");
      const matchedRoom = rooms.find((r) => resolveRoomTilePath(r) === clean);
      const fallback = clean.split("/").pop() || clean;
      handleUpdateSelectedHotspot({
        target: matchedRoom
          ? matchedRoom.id
          : clean.replace(/[^a-zA-Z0-9_-]/g, "_"),
        targetTilePath: clean,
        label: matchedRoom
          ? matchedRoom.name
          : {
              en: selectedHotspot?.label.en || fallback,
              ar: selectedHotspot?.label.ar || fallback,
            },
      });
    },
    [selectedHotspotId, rooms, selectedHotspot, handleUpdateSelectedHotspot]
  );

  // =========================================================================
  // TAB 2: FURNITURE PIECE MUTATIONS
  // =========================================================================
  const handlePlaceFurnitureAt = useCallback(
    (pos: [number, number, number]) => {
      const newId = `furn-${Date.now()}`;
      const newItem: TourFurnitureItem = {
        id: newId,
        position: pos,
        category: { en: "Seating", ar: "الأثاث" },
        name: { en: "Bespoke Designer Piece", ar: "قطعة أثاث مصممة" },
        brand: { en: "Italian Atelier", ar: "تصميم إيطالي" },
        material: {
          en: "Natural stone & textured linen",
          ar: "حجر طبيعي وقماش فاخر",
        },
        dimensions: { en: "220 × 95 × 78 cm", ar: "220 × 95 × 78 سم" },
        colors: ["#E6DEC8", "#A67C52", "#161412"],
        priceAed: 48000,
        includedInSale: true,
        detail: {
          en: "Curated designer furniture tailored for this residence.",
          ar: "قطعة أثاث منتقاة بعناية لتتناغم مع تفاصيل هذا العقار.",
        },
      };
      mutateActiveRoom((r) => ({
        ...r,
        furnitureItems: [...(r.furnitureItems ?? []), newItem],
      }));
      setSelectedFurnitureId(newId);
      setFurniturePlacementMode(false);
    },
    [mutateActiveRoom]
  );

  const handleUpdateSelectedFurniture = useCallback(
    (patch: Partial<TourFurnitureItem>) => {
      if (!selectedFurnitureId) return;
      mutateActiveRoom((r) => ({
        ...r,
        furnitureItems: (r.furnitureItems ?? []).map((f) =>
          f.id === selectedFurnitureId ? { ...f, ...patch } : f
        ),
      }));
    },
    [selectedFurnitureId, mutateActiveRoom]
  );

  // =========================================================================
  // TAB 3: FURNITURE STYLE / COLOR VARIANT MUTATIONS
  // =========================================================================
  const handleAddStyleVariant = useCallback(() => {
    const newId = `style-${Date.now()}`;
    const newVariant: TourStyleVariant = {
      id: newId,
      name: { en: "New Interior Design", ar: "تصميم أثاث جديد" },
      subtitle: { en: "Custom Palette", ar: "ألوان مخصصة" },
      palette: ["#E6DEC8", "#A67C52", "#161412"],
      tilePath: resolveRoomTilePath(activeRoom),
    };
    mutateActiveRoom((r) => ({
      ...r,
      styleVariants: [...(r.styleVariants ?? []), newVariant],
    }));
    setSelectedStyleId(newId);
  }, [activeRoom, mutateActiveRoom]);

  const handleUpdateSelectedStyle = useCallback(
    (patch: Partial<TourStyleVariant>) => {
      if (!selectedStyleId) return;
      mutateActiveRoom((r) => ({
        ...r,
        styleVariants: (r.styleVariants ?? []).map((s) =>
          s.id === selectedStyleId ? { ...s, ...patch } : s
        ),
      }));
    },
    [selectedStyleId, mutateActiveRoom]
  );

  // =========================================================================
  // SAVE / COPY / RESET
  // =========================================================================
  const handleSaveAll = useCallback(async () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(rooms));
    } catch {}

    let savedToDisk = false;
    try {
      const res = await fetch("/api/tour-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId: property.id, rooms }),
      });
      if (res.ok) {
        const data = (await res.json()) as { savedToDisk?: boolean };
        savedToDisk = Boolean(data.savedToDisk);
      }
    } catch {}

    setHasUnsavedChanges(false);
    setSaveNotice(
      savedToDisk
        ? isArabic
          ? "تم الحفظ في ملفات المشروع والمتصفح ✓"
          : "Saved to project JSON & browser ✓"
        : isArabic
          ? "تم الحفظ في المتصفح ✓"
          : "Saved locally ✓"
    );
    setTimeout(() => setSaveNotice(null), 2800);
  }, [property.id, rooms, storageKey, isArabic]);

  const handleResetAll = useCallback(async () => {
    setRooms(defaultManifest.rooms);
    setActiveRoomId(defaultManifest.initialRoomId);
    setPreviewTileOverride(null);
    setSelectedHotspotId(null);
    setSelectedFurnitureId(null);
    setSelectedStyleId(null);
    setHasUnsavedChanges(false);

    try {
      localStorage.removeItem(storageKey);
      await fetch("/api/tour-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId: property.id, rooms: null }),
      });
    } catch {}

    setSaveNotice(
      isArabic ? "تمت استعادة الإعدادات الافتراضية" : "Restored default layout"
    );
    setTimeout(() => setSaveNotice(null), 2400);
  }, [defaultManifest, property.id, storageKey, isArabic]);

  const handleCopyJson = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(rooms, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2200);
    } catch {}
  }, [rooms]);

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className="flex h-dvh w-screen flex-col overflow-hidden bg-espresso text-travertine"
    >
      {/* DEDICATED EDITOR STUDIO TOP BAR */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-travertine/12 bg-espresso px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="hidden shrink-0 sm:inline-flex">
            <ManaraLogo variant="light" size="sm" />
          </Link>
          <span className="hidden h-5 w-px bg-travertine/15 sm:inline-block" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-bronze/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-bronze-light">
                {isArabic ? "محرر الجولات 360°" : "360° AUTHORING STUDIO"}
              </span>
              <span className="truncate font-editorial text-lg text-travertine">
                {property.title[locale]}
              </span>
            </div>
          </div>

          {/* Quick Residence Switcher */}
          <div className="hidden items-center gap-1 ps-2 xl:flex">
            {properties.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                href={`/tour/${item.id}/editor`}
                className={`rounded-full border px-2.5 py-1 text-[10px] font-mono transition ${
                  item.id === property.id
                    ? "border-bronze-light bg-bronze text-travertine"
                    : "border-travertine/15 text-sand/70 hover:border-bronze/60"
                }`}
              >
                {item.code}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-travertine/18 px-3 text-xs text-sand hover:border-bronze-light hover:text-travertine cursor-pointer"
          >
            <LanguageMeridianIcon className="h-3.5 w-3.5 text-bronze-light" />
            <span>{isArabic ? "EN" : "العربية"}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSaveAll()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-bronze px-4 text-xs font-semibold text-travertine transition hover:bg-bronze-hover cursor-pointer"
          >
            <ArchSaveIcon className="h-4 w-4" />
            <span>
              {hasUnsavedChanges
                ? isArabic
                  ? "حفظ التعديلات *"
                  : "Save *"
                : isArabic
                  ? "حفظ التعديلات"
                  : "Save"}
            </span>
          </button>

          <Link
            href={`/tour/${property.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-travertine px-4 text-xs font-semibold text-espresso transition hover:bg-sand"
          >
            <span>{isArabic ? "فتح العرض العام" : "Preview Public Tour"}</span>
            <ArchArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* MAIN SPLIT WORKSPACE: 3D VIEWPORT (LEFT/START) + INSPECTOR STUDIO (RIGHT/END) */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* 3D Interactive Stage */}
        <div className="relative min-h-[45vh] flex-1 bg-espresso">
          <ManaraSpatialEngine
            rooms={rooms}
            activeRoomId={activeRoomId}
            activeTilePathOverride={previewTileOverride}
            onActiveRoomChange={setActiveRoomId}
            locale={locale}
            engineRef={engineRef}
            editMode
            showFurnitureTags
            placementMode={placementMode}
            furniturePlacementMode={furniturePlacementMode}
            selectedHotspotId={selectedHotspotId}
            selectedFurnitureId={selectedFurnitureId}
            onSelectHotspot={(id) => {
              setActiveTab("portals");
              setSelectedHotspotId(id);
            }}
            onSelectFurniture={(id) => {
              setActiveTab("furniture");
              setSelectedFurnitureId(id);
            }}
            onMoveHotspot={handleMoveHotspot}
            onPlaceHotspotAt={handleCreateHotspotAt}
            onPlaceFurnitureAt={handlePlaceFurnitureAt}
            className="h-full w-full"
          />

          {/* Active Mode Prompt Banner */}
          {(placementMode || furniturePlacementMode) && (
            <div className="pointer-events-none absolute inset-x-4 top-4 z-30 flex justify-center">
              <div className="pointer-events-auto inline-flex items-center gap-3 rounded-full border border-bronze-light bg-bronze/95 px-5 py-2 text-xs font-semibold text-travertine shadow-2xl">
                <ArchCursorPinIcon className="h-4 w-4" />
                <span>
                  {placementMode
                    ? isArabic
                      ? "انقر على الأرضية لإضافة نقطة انتقال جديدة"
                      : "Click anywhere on the floor to drop a walking portal"
                    : isArabic
                      ? "انقر مباشرة فوق أي قطعة أثاث (كنبة، طاولة، ثريا) لإضافة بطاقة تفاصيلها"
                      : "Click directly on any furniture piece (sofa, table, lamp) to tag it"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPlacementMode(false);
                    setFurniturePlacementMode(false);
                  }}
                  className="rounded-full bg-espresso/30 px-2.5 py-0.5 text-[11px] hover:bg-espresso/50 cursor-pointer"
                >
                  {isArabic ? "إلغاء" : "Cancel"}
                </button>
              </div>
            </div>
          )}

          {/* Style Preview Banner if previewing an alternate furniture tiles folder */}
          {previewTileOverride && (
            <div className="absolute start-4 top-4 z-25 inline-flex items-center gap-2.5 rounded-full border border-bronze-light bg-espresso/90 px-4 py-1.5 text-xs text-sand backdrop-blur-xl">
              <ArchPaletteIcon className="h-3.5 w-3.5 text-bronze-light" />
              <span dir="ltr" className="font-mono text-[11px]">
                {previewTileOverride}
              </span>
              <button
                type="button"
                onClick={() => setPreviewTileOverride(null)}
                className="rounded-full bg-bronze/35 px-2 py-0.5 text-[10px] text-travertine hover:bg-bronze cursor-pointer"
              >
                {isArabic ? "الأصلي" : "Original"}
              </button>
            </div>
          )}

          {/* Bottom Room Switcher Strip */}
          <div className="absolute inset-x-4 bottom-4 z-25 flex justify-center">
            <div
              data-lenis-prevent
              className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-travertine/16 bg-espresso/85 p-1.5 backdrop-blur-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {rooms.map((room) => {
                const isCurrent = room.id === activeRoom.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => handleSwitchRoom(room.id)}
                    className={`flex shrink-0 items-center gap-2 rounded-full border pe-3 ps-1.5 py-1 text-xs transition cursor-pointer ${
                      isCurrent
                        ? "border-bronze-light bg-bronze/30 text-travertine"
                        : "border-transparent text-sand/75 hover:border-travertine/20 hover:text-travertine"
                    }`}
                  >
                    <span className="h-7 w-7 overflow-hidden rounded-full border border-travertine/20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getRoomThumbUrl(room)}
                        alt={room.name[locale]}
                        className="h-full w-full object-cover"
                      />
                    </span>
                    <span className="whitespace-nowrap">{room.name[locale]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* DEDICATED INSPECTOR SIDEBAR (3 TABS: PORTALS / FURNITURE / STYLES) */}
        <aside
          data-lenis-prevent
          className="flex h-[48vh] w-full shrink-0 flex-col border-t border-travertine/12 bg-espresso-soft lg:h-auto lg:w-[410px] lg:border-s lg:border-t-0"
        >
          {/* 3-Tab Navigation */}
          <div className="grid grid-cols-3 gap-1 border-b border-travertine/12 p-2.5">
            {(
              [
                {
                  id: "portals",
                  icon: ArchSlidersIcon,
                  en: "Portals",
                  ar: "نقاط المشي",
                  count: activeRoom.hotspots.length,
                },
                {
                  id: "furniture",
                  icon: ArchFurnitureIcon,
                  en: "Furniture",
                  ar: "قطع الأثاث",
                  count: activeRoom.furnitureItems?.length ?? 0,
                },
                {
                  id: "styles",
                  icon: ArchPaletteIcon,
                  en: "Styles",
                  ar: "تصاميم الأثاث",
                  count: activeRoom.styleVariants?.length ?? 0,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isSel = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setPlacementMode(false);
                    setFurniturePlacementMode(false);
                  }}
                  className={`flex flex-col items-center justify-center gap-1 rounded-2xl border py-2.5 text-[11px] font-medium transition cursor-pointer ${
                    isSel
                      ? "border-bronze-light bg-bronze/25 text-travertine"
                      : "border-transparent bg-espresso/45 text-sand/70 hover:border-travertine/15 hover:text-travertine"
                  }`}
                >
                  <Icon className="h-4 w-4 text-bronze-light" />
                  <span>
                    {isArabic ? tab.ar : tab.en} ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Tab Body */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {/* ==================== TAB 1: FLOOR PORTALS ==================== */}
            {activeTab === "portals" && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPlacementMode((v) => !v)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      placementMode
                        ? "border-travertine bg-bronze text-travertine"
                        : "border-bronze/55 bg-bronze/20 text-travertine hover:bg-bronze/40"
                    }`}
                  >
                    <ArchCursorPinIcon className="h-4 w-4" />
                    <span>
                      {isArabic ? "انقر على الأرضية" : "Click Floor to Add"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const pt = engineRef.current?.getCenterFloorPoint() ?? [
                        0,
                        DEFAULT_FLOOR_Y,
                        -1.5,
                      ];
                      handleCreateHotspotAt(pt);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-travertine/18 bg-espresso/60 px-3 py-2 text-xs text-travertine hover:border-bronze-light cursor-pointer"
                  >
                    <ArchAddPinIcon className="h-4 w-4 text-bronze-light" />
                    <span>{isArabic ? "إضافة أمام الكاميرا" : "Drop Ahead"}</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeRoom.hotspots.map((spot, idx) => (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setSelectedHotspotId(spot.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs cursor-pointer ${
                        spot.id === selectedHotspotId
                          ? "border-bronze-light bg-bronze text-travertine"
                          : "border-travertine/15 bg-espresso/55 text-sand/85 hover:border-bronze/50"
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-75">
                        #{idx + 1}
                      </span>
                      <span className="max-w-[140px] truncate">
                        {spot.label[locale]}
                      </span>
                    </button>
                  ))}
                </div>

                {selectedHotspot && (
                  <div className="space-y-3.5 rounded-2xl border border-bronze/35 bg-espresso/65 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-bronze-light">
                        {isArabic ? "تعديل نقطة المشي" : "Selected Floor Portal"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          mutateActiveRoom((r) => ({
                            ...r,
                            hotspots: r.hotspots.filter(
                              (h) => h.id !== selectedHotspot.id
                            ),
                          }));
                          setSelectedHotspotId(null);
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-red-400/35 bg-red-500/15 text-red-200 hover:bg-red-500/35 cursor-pointer"
                      >
                        <ArchTrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-1.5 text-[11px] text-sand/80">
                        <ArchFolderIcon className="h-3.5 w-3.5 text-bronze-light" />
                        <span>
                          {isArabic
                            ? "ملف المشهد المستهدف (داخل public/tiles)"
                            : "Target Tiles Folder Path"}
                        </span>
                      </label>
                      <div className="flex items-center gap-2">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-bronze/40 bg-espresso">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getThumbUrlForTilePath(
                              selectedHotspot.targetTilePath ||
                                resolveRoomTilePath(activeRoom)
                            )}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <input
                          type="text"
                          dir="ltr"
                          value={selectedHotspot.targetTilePath ?? ""}
                          onChange={(e) =>
                            handleAssignPortalTilePath(e.target.value)
                          }
                          className="w-full rounded-xl border border-travertine/18 bg-espresso px-3 py-2 font-mono text-xs text-travertine focus:border-bronze-light focus:outline-none"
                        />
                      </div>

                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder={
                          isArabic
                            ? "ابحث في مجلدات public/tiles..."
                            : "Search /public/tiles folders..."
                        }
                        className="w-full rounded-xl border border-travertine/12 bg-espresso/80 px-3 py-1.5 text-xs text-travertine placeholder:text-sand/40 focus:border-bronze/60 focus:outline-none"
                      />

                      <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-travertine/10 bg-espresso p-1.5">
                        {!catalogLoaded ? (
                          <p className="py-3 text-center text-[11px] text-sand/60">
                            {isArabic ? "جاري قراءة المجلدات..." : "Scanning tiles..."}
                          </p>
                        ) : (
                          filteredCatalog.map((node) => (
                            <button
                              key={node.tilePath}
                              type="button"
                              onClick={() =>
                                handleAssignPortalTilePath(node.tilePath)
                              }
                              className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-start transition cursor-pointer ${
                                selectedHotspot.targetTilePath === node.tilePath
                                  ? "bg-bronze/35 text-travertine"
                                  : "text-sand/80 hover:bg-travertine/[0.08]"
                              }`}
                            >
                              <span className="h-6 w-6 shrink-0 overflow-hidden rounded border border-travertine/15">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={node.thumbUrl}
                                  alt=""
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              </span>
                              <span
                                dir="ltr"
                                className="min-w-0 flex-1 truncate font-mono text-[11px]"
                              >
                                {node.tilePath}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        dir="rtl"
                        value={selectedHotspot.label.ar}
                        onChange={(e) =>
                          handleUpdateSelectedHotspot({
                            label: { ...selectedHotspot.label, ar: e.target.value },
                          })
                        }
                        placeholder="الاسم بالعربية"
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine focus:border-bronze-light focus:outline-none"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={selectedHotspot.label.en}
                        onChange={(e) =>
                          handleUpdateSelectedHotspot({
                            label: { ...selectedHotspot.label, en: e.target.value },
                          })
                        }
                        placeholder="English label"
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine focus:border-bronze-light focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 border-t border-travertine/10 pt-2.5">
                      {(
                        [
                          { axis: 0, label: "X", min: -3.6, max: 3.6 },
                          { axis: 1, label: "Y", min: -1.35, max: -0.45 },
                          { axis: 2, label: "Z", min: -3.6, max: 3.6 },
                        ] as const
                      ).map(({ axis, label, min, max }) => (
                        <div key={label} className="flex items-center gap-2">
                          <span className="w-4 font-mono text-[11px] text-bronze-light">
                            {label}
                          </span>
                          <input
                            type="range"
                            min={min}
                            max={max}
                            step={0.02}
                            value={selectedHotspot.position[axis]}
                            onChange={(e) => {
                              const next: [number, number, number] = [
                                ...selectedHotspot.position,
                              ];
                              next[axis] = Number(e.target.value);
                              handleMoveHotspot(selectedHotspot.id, next);
                            }}
                            className="h-1 flex-1 accent-[#A67C52] cursor-pointer"
                          />
                          <span className="w-11 text-end font-mono text-[10px] text-sand/80">
                            {selectedHotspot.position[axis].toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ==================== TAB 2: FURNITURE PIECES ==================== */}
            {activeTab === "furniture" && (
              <>
                <button
                  type="button"
                  onClick={() => setFurniturePlacementMode((v) => !v)}
                  className={`flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    furniturePlacementMode
                      ? "border-travertine bg-bronze text-travertine"
                      : "border-bronze/55 bg-bronze/20 text-travertine hover:bg-bronze/40"
                  }`}
                >
                  <ArchCursorPinIcon className="h-4 w-4" />
                  <span>
                    {furniturePlacementMode
                      ? isArabic
                        ? "انقر فوق قطعة الأثاث في المشهد..."
                        : "Click on any furniture item in 3D..."
                      : isArabic
                        ? "إضافة بطاقة قطعة أثاث بالنقر في المشهد"
                        : "Click 3D Scene to Tag Furniture"}
                  </span>
                </button>

                <div className="flex flex-wrap gap-1.5">
                  {(activeRoom.furnitureItems ?? []).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedFurnitureId(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs cursor-pointer ${
                        item.id === selectedFurnitureId
                          ? "border-bronze-light bg-bronze text-travertine"
                          : "border-travertine/15 bg-espresso/55 text-sand/85 hover:border-bronze/50"
                      }`}
                    >
                      <span className="max-w-[160px] truncate">
                        {item.name[locale]}
                      </span>
                    </button>
                  ))}
                </div>

                {selectedFurniture && (
                  <div className="space-y-3 rounded-2xl border border-bronze/35 bg-espresso/65 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-bronze-light">
                        {isArabic ? "تفاصيل قطعة الأثاث" : "Furniture Specification"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          mutateActiveRoom((r) => ({
                            ...r,
                            furnitureItems: (r.furnitureItems ?? []).filter(
                              (f) => f.id !== selectedFurniture.id
                            ),
                          }));
                          setSelectedFurnitureId(null);
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-red-400/35 bg-red-500/15 text-red-200 hover:bg-red-500/35 cursor-pointer"
                      >
                        <ArchTrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        dir="rtl"
                        value={selectedFurniture.name.ar}
                        onChange={(e) =>
                          handleUpdateSelectedFurniture({
                            name: { ...selectedFurniture.name, ar: e.target.value },
                          })
                        }
                        placeholder="اسم القطعة (عربي)"
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={selectedFurniture.name.en}
                        onChange={(e) =>
                          handleUpdateSelectedFurniture({
                            name: { ...selectedFurniture.name, en: e.target.value },
                          })
                        }
                        placeholder="Piece Name (EN)"
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        dir="rtl"
                        value={selectedFurniture.brand.ar}
                        onChange={(e) =>
                          handleUpdateSelectedFurniture({
                            brand: { ...selectedFurniture.brand, ar: e.target.value },
                          })
                        }
                        placeholder="العلامة التجارية (عربي)"
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={selectedFurniture.brand.en}
                        onChange={(e) =>
                          handleUpdateSelectedFurniture({
                            brand: { ...selectedFurniture.brand, en: e.target.value },
                          })
                        }
                        placeholder="Brand / Designer (EN)"
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={selectedFurniture.dimensions[locale]}
                        onChange={(e) =>
                          handleUpdateSelectedFurniture({
                            dimensions: {
                              ...selectedFurniture.dimensions,
                              [locale]: e.target.value,
                            },
                          })
                        }
                        placeholder={isArabic ? "الأبعاد" : "Dimensions"}
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 font-mono text-xs text-travertine"
                      />
                      <input
                        type="number"
                        value={selectedFurniture.priceAed ?? 0}
                        onChange={(e) =>
                          handleUpdateSelectedFurniture({
                            priceAed: Number(e.target.value) || 0,
                          })
                        }
                        placeholder="AED Value"
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 font-mono text-xs text-travertine"
                      />
                    </div>

                    <input
                      type="text"
                      value={selectedFurniture.material[locale]}
                      onChange={(e) =>
                        handleUpdateSelectedFurniture({
                          material: {
                            ...selectedFurniture.material,
                            [locale]: e.target.value,
                          },
                        })
                      }
                      placeholder={isArabic ? "الخامة والمواد" : "Materials"}
                      className="w-full rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine"
                    />

                    <textarea
                      rows={2}
                      value={selectedFurniture.detail[locale]}
                      onChange={(e) =>
                        handleUpdateSelectedFurniture({
                          detail: {
                            ...selectedFurniture.detail,
                            [locale]: e.target.value,
                          },
                        })
                      }
                      placeholder={isArabic ? "وصف القطعة" : "Description"}
                      className="w-full rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine"
                    />

                    <div className="space-y-1.5 border-t border-travertine/10 pt-2">
                      {(
                        [
                          { axis: 0, label: "X", min: -0.95, max: 0.95 },
                          { axis: 1, label: "Y", min: -0.85, max: 0.85 },
                          { axis: 2, label: "Z", min: -0.95, max: 0.95 },
                        ] as const
                      ).map(({ axis, label, min, max }) => (
                        <div key={label} className="flex items-center gap-2">
                          <span className="w-4 font-mono text-[11px] text-bronze-light">
                            {label}
                          </span>
                          <input
                            type="range"
                            min={min}
                            max={max}
                            step={0.02}
                            value={selectedFurniture.position[axis]}
                            onChange={(e) => {
                              const next: [number, number, number] = [
                                ...selectedFurniture.position,
                              ];
                              next[axis] = Number(e.target.value);
                              handleUpdateSelectedFurniture({ position: next });
                            }}
                            className="h-1 flex-1 accent-[#A67C52] cursor-pointer"
                          />
                          <span className="w-11 text-end font-mono text-[10px] text-sand/80">
                            {selectedFurniture.position[axis].toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ==================== TAB 3: FURNITURE STYLES & COLOR TILES ==================== */}
            {activeTab === "styles" && (
              <>
                <button
                  type="button"
                  onClick={handleAddStyleVariant}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-bronze/55 bg-bronze/20 px-4 py-2.5 text-xs font-semibold text-travertine transition hover:bg-bronze/40 cursor-pointer"
                >
                  <ArchAddPinIcon className="h-4 w-4 text-bronze-light" />
                  <span>
                    {isArabic
                      ? "إضافة تصميم / لون أثاث جديد لهذه الغرفة"
                      : "Add Furniture / Color Style Variant"}
                  </span>
                </button>

                <div className="space-y-2">
                  {(activeRoom.styleVariants ?? []).map((variant) => {
                    const isSel = variant.id === selectedStyleId;
                    return (
                      <div
                        key={variant.id}
                        className={`flex items-center gap-2.5 rounded-2xl border p-2 transition ${
                          isSel
                            ? "border-bronze-light bg-bronze/25"
                            : "border-travertine/12 bg-espresso/55 hover:border-bronze/45"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedStyleId(variant.id)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-start cursor-pointer"
                        >
                          <span className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-travertine/20">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={getThumbUrlForTilePath(variant.tilePath)}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold text-travertine">
                              {variant.name[locale]}
                            </span>
                            <span className="mt-1 flex items-center gap-1">
                              {variant.palette.map((c, i) => (
                                <span
                                  key={`${variant.id}-${c}-${i}`}
                                  style={{ backgroundColor: c }}
                                  className="h-2.5 w-2.5 rounded-full border border-travertine/40"
                                />
                              ))}
                            </span>
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            engineRef.current?.morphToTilePath(
                              variant.tilePath,
                              () => setPreviewTileOverride(variant.tilePath)
                            )
                          }
                          className="shrink-0 rounded-full border border-bronze/50 bg-bronze/20 px-2.5 py-1 text-[10px] font-medium text-sand hover:bg-bronze hover:text-travertine cursor-pointer"
                        >
                          {isArabic ? "معاينة" : "Preview"}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {selectedStyle && (
                  <div className="space-y-3 rounded-2xl border border-bronze/35 bg-espresso/65 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-bronze-light">
                        {isArabic
                          ? "تعديل تصميم الأثاث وملف الـ Tiles"
                          : "Edit Style & Tiles Folder"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          mutateActiveRoom((r) => ({
                            ...r,
                            styleVariants: (r.styleVariants ?? []).filter(
                              (s) => s.id !== selectedStyle.id
                            ),
                          }));
                          setSelectedStyleId(null);
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-red-400/35 bg-red-500/15 text-red-200 hover:bg-red-500/35 cursor-pointer"
                      >
                        <ArchTrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        dir="rtl"
                        value={selectedStyle.name.ar}
                        onChange={(e) =>
                          handleUpdateSelectedStyle({
                            name: { ...selectedStyle.name, ar: e.target.value },
                          })
                        }
                        placeholder="اسم التصميم (عربي)"
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={selectedStyle.name.en}
                        onChange={(e) =>
                          handleUpdateSelectedStyle({
                            name: { ...selectedStyle.name, en: e.target.value },
                          })
                        }
                        placeholder="Style Name (EN)"
                        className="rounded-xl border border-travertine/15 bg-espresso px-2.5 py-1.5 text-xs text-travertine"
                      />
                    </div>

                    {/* 3 Live Color Palette Pickers */}
                    <div className="flex items-center justify-between rounded-xl border border-travertine/12 bg-espresso px-3 py-2">
                      <span className="text-[11px] text-sand/75">
                        {isArabic ? "ألوان التصميم:" : "Palette Swatches:"}
                      </span>
                      <div className="flex items-center gap-2">
                        {selectedStyle.palette.map((hex, idx) => (
                          <input
                            key={idx}
                            type="color"
                            value={hex}
                            onChange={(e) => {
                              const next: [string, string, string] = [
                                ...selectedStyle.palette,
                              ];
                              next[idx] = e.target.value;
                              handleUpdateSelectedStyle({ palette: next });
                            }}
                            className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent"
                          />
                        ))}
                      </div>
                    </div>

                    {/* Assign Alternate Tiles Folder for this Furniture Design */}
                    <div className="space-y-2">
                      <label className="block text-[11px] text-sand/80">
                        {isArabic
                          ? "ملف الـ Tiles الخاص بهذا الأثاث / اللون:"
                          : "Alternate /tiles Folder for This Style:"}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={selectedStyle.tilePath}
                        onChange={(e) =>
                          handleUpdateSelectedStyle({
                            tilePath: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-travertine/18 bg-espresso px-3 py-2 font-mono text-xs text-travertine focus:border-bronze-light focus:outline-none"
                      />

                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder={
                          isArabic
                            ? "اختر مجلد Tiles من القرص..."
                            : "Pick /public/tiles folder..."
                        }
                        className="w-full rounded-xl border border-travertine/12 bg-espresso/80 px-3 py-1.5 text-xs text-travertine placeholder:text-sand/40 focus:border-bronze/60 focus:outline-none"
                      />

                      <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-travertine/10 bg-espresso p-1.5">
                        {filteredCatalog.map((node) => (
                          <button
                            key={node.tilePath}
                            type="button"
                            onClick={() => {
                              handleUpdateSelectedStyle({
                                tilePath: node.tilePath,
                              });
                              engineRef.current?.morphToTilePath(
                                node.tilePath,
                                () => setPreviewTileOverride(node.tilePath)
                              );
                            }}
                            className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-start transition cursor-pointer ${
                              selectedStyle.tilePath === node.tilePath
                                ? "bg-bronze/35 text-travertine"
                                : "text-sand/80 hover:bg-travertine/[0.08]"
                            }`}
                          >
                            <span className="h-6 w-6 shrink-0 overflow-hidden rounded border border-travertine/15">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={node.thumbUrl}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            </span>
                            <span
                              dir="ltr"
                              className="min-w-0 flex-1 truncate font-mono text-[11px]"
                            >
                              {node.tilePath}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Inspector Footer */}
          <div className="border-t border-travertine/12 bg-espresso p-4">
            {saveNotice && (
              <p className="mb-2 text-center text-xs font-medium text-bronze-light">
                {saveNotice}
              </p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleSaveAll()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-bronze px-4 py-2.5 text-xs font-semibold text-travertine transition hover:bg-bronze-hover cursor-pointer"
              >
                <ArchSaveIcon className="h-4 w-4" />
                <span>
                  {hasUnsavedChanges
                    ? isArabic
                      ? "حفظ كل التعديلات *"
                      : "Save All Changes *"
                    : isArabic
                      ? "حفظ التعديلات"
                      : "Save Layout"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyJson()}
                title={isArabic ? "نسخ JSON" : "Copy JSON"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-travertine/18 text-sand hover:border-bronze-light hover:text-travertine cursor-pointer"
              >
                {copiedJson ? (
                  <ArchCheckIcon className="h-4 w-4 text-bronze-light" />
                ) : (
                  <ArchCopyIcon className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleResetAll()}
                title={isArabic ? "استعادة الافتراضي" : "Reset Default"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-travertine/18 text-sand hover:border-red-400/60 hover:text-red-200 cursor-pointer"
              >
                <ArchResetIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
