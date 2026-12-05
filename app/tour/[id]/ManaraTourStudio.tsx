"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { properties, type Property } from "../../data/properties";
import {
  getPropertyTourManifest,
  getRoomThumbUrl,
  resolveRoomTilePath,
  type TourPortalHotspot,
  type TourRoomNode,
  type TourStyleVariant,
} from "../../data/tourManifest";
import { useLanguage } from "../../context/LanguageContext";
import { useCurrency, type CurrencyCode } from "../../context/CurrencyContext";
import {
  DEFAULT_FLOOR_Y,
  METERS_PER_WORLD_UNIT,
  type AdvisorLaserPing,
  type CameraPose,
  type LaserMeasurement,
  type ManaraSpatialEngineHandle,
} from "../../components/tour/ManaraSpatialEngine";
import type { LiveTourSessionState } from "../../api/tour-session/route";
import {
  AtmospherePopover,
  CoBrowsePopover,
  DirectorsCutBar,
  FurnitureStylePopover,
  LaserRulerPanel,
} from "./TourExperiencePanels";
import TourOnboardingGuide, {
  TOUR_GUIDE_STEPS,
} from "./TourOnboardingGuide";
import {
  ArchArrowLeft,
  ArchArrowUpRight,
  ArchAreaIcon,
  ArchAtmosphereIcon,
  ArchBathIcon,
  ArchBroadcastIcon,
  ArchCheckIcon,
  ArchChevronLeft,
  ArchChevronRight,
  ArchCloseIcon,
  ArchCoBrowseIcon,
  ArchDirectorIcon,
  ArchExitFullscreenIcon,
  ArchEyeIcon,
  ArchEyeSlashIcon,
  ArchFullscreenIcon,
  ArchFurnitureIcon,
  ArchHelpIcon,
  ArchInfoIcon,
  ArchMaterialPinIcon,
  ArchMinusIcon,
  ArchPaletteIcon,
  ArchPlusIcon,
  ArchRulerIcon,
  ArchShareIcon,
  ArchSuiteIcon,
  ArchWhatsAppIcon,
  LanguageMeridianIcon,
  Spatial360Icon,
} from "../../components/ui/ArchitecturalIcons";

const ManaraSpatialEngine = dynamic(
  () => import("../../components/tour/ManaraSpatialEngine"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-espresso">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border border-bronze/25 border-t-bronze-light" />
          <span className="text-[11px] uppercase tracking-[0.26em] text-sand/70">
            MANARA · 360°
          </span>
        </div>
      </div>
    ),
  }
);

const CURRENCIES: CurrencyCode[] = ["AED", "USD", "SAR", "EUR"];
const DIRECTOR_ACT_DURATION_MS = 8500;
const ONBOARDING_STORAGE_KEY = "manara.tour.onboarding.seen.v1";

function buildRoomFromTilePath(
  tilePath: string,
  indexNumber: number,
  labelEn?: string,
  labelAr?: string
): TourRoomNode {
  const clean = tilePath.replace(/^\/+|\/+$/g, "");
  const parts = clean.split("/");
  const hotId = parts[parts.length - 1] || `SCENE-${indexNumber}`;
  const placeId = parts.length >= 3 ? parts[1] : "DIRECT";
  const facilitiesId = parts.length >= 3 ? parts[0] : "LOCAL";
  const id = clean.replace(/[^a-zA-Z0-9_-]/g, "_");

  return {
    id,
    index: String(indexNumber).padStart(2, "0"),
    name: {
      en: labelEn?.trim() || hotId,
      ar: labelAr?.trim() || hotId,
    },
    zone: {
      en: placeId === "DIRECT" ? "Custom Scene" : `${facilitiesId} · ${placeId}`,
      ar: placeId === "DIRECT" ? "مشهد مخصص" : `${facilitiesId} · ${placeId}`,
    },
    facilitiesId,
    placeId,
    tileBase: hotId,
    preview: hotId,
    tilePath: clean,
    maxLevel: 4,
    mapPos: { x: 0, y: 0 },
    hotspots: [],
  };
}

type ActivePanel =
  | null
  | "style"
  | "atmosphere"
  | "measure"
  | "cobrowse"
  | "info";

type ManaraTourStudioProps = {
  property: Property;
};

/**
 * Pure Public Buyer-Facing 360° Spatial Walkthrough Showcase (/tour/[id]).
 * Editing & hotspot/furniture authoring lives cleanly in its own route (/tour/[id]/editor).
 */
export default function ManaraTourStudio({ property }: ManaraTourStudioProps) {
  const { locale, isArabic, toggleLocale } = useLanguage();
  const { currency, setCurrency, formatPrice } = useCurrency();
  const searchParams = useSearchParams();

  const defaultManifest = useMemo(
    () => getPropertyTourManifest(property.id),
    [property.id]
  );

  const storageKey = `manara.tour.overrides.${property.id}`;
  const [rooms, setRooms] = useState<TourRoomNode[]>(defaultManifest.rooms);

  // URL deep-link params (?room=...&yaw=...&session=...&role=guest)
  const initialRoomParam = searchParams.get("room");
  const initialYawParam = searchParams.get("yaw");
  const initialSessionParam = searchParams.get("session");
  const initialRoleParam = searchParams.get("role");

  const parsedInitialYaw = useMemo(() => {
    if (!initialYawParam) return undefined;
    const n = Number(initialYawParam);
    return Number.isFinite(n) ? n : undefined;
  }, [initialYawParam]);

  const resolvedInitialRoom = useMemo(() => {
    if (
      initialRoomParam &&
      defaultManifest.rooms.some((r) => r.id === initialRoomParam)
    ) {
      return initialRoomParam;
    }
    return defaultManifest.initialRoomId;
  }, [initialRoomParam, defaultManifest]);

  const [activeRoomId, setActiveRoomId] = useState<string>(resolvedInitialRoom);
  /** Selected furniture/color style tilePath per room (morphs the room in-place!) */
  const [styleTileByRoom, setStyleTileByRoom] = useState<Record<string, string>>(
    {}
  );

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [zenMode, setZenMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedView, setCopiedView] = useState(false);

  // One-time step-by-step interactive guide
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const seen = localStorage.getItem(ONBOARDING_STORAGE_KEY);
        if (!seen) {
          setShowOnboarding(true);
        }
      } catch {
        // Ignore storage restrictions
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleFinishOnboarding = useCallback(() => {
    setShowOnboarding(false);
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
    } catch {}
  }, []);

  const activeGuideKey = showOnboarding
    ? TOUR_GUIDE_STEPS[onboardingStep]?.id ?? null
    : null;

  const guidePulse = (matches: boolean) =>
    matches
      ? "ring-2 ring-bronze-light ring-offset-2 ring-offset-espresso shadow-[0_0_24px_rgba(201,166,126,0.9)]"
      : "";

  // 1) Dubai Live Atmosphere
  const [atmosphereValue, setAtmosphereValue] = useState(0);

  // 2) Director's Cut Guided Walkthrough
  const [directorMode, setDirectorMode] = useState(false);
  const [directorPaused, setDirectorPaused] = useState(false);
  const [directorProgressPct, setDirectorProgressPct] = useState(0);

  // 3) Architectural 3D Floor Laser Ruler
  const [measureUnit, setMeasureUnit] = useState<"m" | "ft">("m");
  const [measureAnchor, setMeasureAnchor] = useState<
    [number, number, number] | null
  >(null);
  const [measurementsByRoom, setMeasurementsByRoom] = useState<
    Record<string, LaserMeasurement[]>
  >({});

  // 4) Interactive Furniture Tags & Material Secrets
  const [showFurnitureTags, setShowFurnitureTags] = useState(true);
  const [showMaterialPins, setShowMaterialPins] = useState(false);

  // 5) Live Co-Browsing Viewing Room
  const [coBrowseRole, setCoBrowseRole] = useState<"host" | "guest" | null>(
    () =>
      initialSessionParam
        ? initialRoleParam === "host"
          ? "host"
          : "guest"
        : null
  );
  const [sessionCode, setSessionCode] = useState<string | null>(
    () => initialSessionParam?.trim().toUpperCase() || null
  );
  const [guestFollowing, setGuestFollowing] = useState(true);
  const [remoteGuestPose, setRemoteGuestPose] = useState<CameraPose | null>(
    null
  );
  const [advisorPing, setAdvisorPing] = useState<AdvisorLaserPing | null>(null);
  const [pingMode, setPingMode] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ManaraSpatialEngineHandle | null>(null);

  const measureMode = activePanel === "measure";

  const togglePanel = useCallback((panel: ActivePanel) => {
    setActivePanel((prev) => {
      const next = prev === panel ? null : panel;
      if (next !== "measure") setMeasureAnchor(null);
      if (next !== "cobrowse") setPingMode(false);
      return next;
    });
  }, []);

  // Load saved overrides created in /tour/[id]/editor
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

  const activeRoomIndex = useMemo(() => {
    const idx = rooms.findIndex((r) => r.id === activeRoomId);
    return idx >= 0 ? idx : 0;
  }, [rooms, activeRoomId]);

  const activeRoom = rooms[activeRoomIndex] ?? rooms[0];
  const activeStyleTileOverride = styleTileByRoom[activeRoom.id] ?? null;
  const effectiveActiveTilePath = useMemo(
    () =>
      (activeStyleTileOverride ?? resolveRoomTilePath(activeRoom)).replace(
        /^\/+|\/+$/g,
        ""
      ),
    [activeStyleTileOverride, activeRoom]
  );

  const activeRoomMeasurements = useMemo(
    () => measurementsByRoom[activeRoom.id] ?? [],
    [measurementsByRoom, activeRoom.id]
  );

  const handleRoomJump = useCallback(
    (targetRoomId: string, walkDirection?: [number, number, number]) => {
      setMeasureAnchor(null);
      if (engineRef.current) {
        void engineRef.current.switchRoom(targetRoomId, walkDirection);
      } else {
        setActiveRoomId(targetRoomId);
      }
    },
    []
  );

  const handleSelectStyleVariant = useCallback(
    (variant: TourStyleVariant) => {
      const cleanPath = variant.tilePath.replace(/^\/+|\/+$/g, "");
      if (cleanPath === effectiveActiveTilePath) return;

      const commit = () => {
        setStyleTileByRoom((prev) => ({
          ...prev,
          [activeRoom.id]: cleanPath,
        }));
      };

      if (engineRef.current) {
        void engineRef.current.morphToTilePath(cleanPath, commit);
      } else {
        commit();
      }
    },
    [activeRoom.id, effectiveActiveTilePath]
  );

  const handleHotspotNavigate = useCallback(
    (hotspot: TourPortalHotspot) => {
      const existingById = rooms.find((r) => r.id === hotspot.target);
      if (existingById) {
        handleRoomJump(existingById.id, hotspot.position);
        return;
      }

      const targetPath = hotspot.targetTilePath?.trim();
      if (targetPath) {
        const clean = targetPath.replace(/^\/+|\/+$/g, "");
        const existingByPath = rooms.find(
          (r) => resolveRoomTilePath(r) === clean
        );
        if (existingByPath) {
          handleRoomJump(existingByPath.id, hotspot.position);
          return;
        }

        const newRoom = buildRoomFromTilePath(
          clean,
          rooms.length + 1,
          hotspot.label.en,
          hotspot.label.ar
        );
        newRoom.hotspots = [
          {
            id: `${newRoom.id}-back-${activeRoom.id}`,
            target: activeRoom.id,
            targetTilePath: resolveRoomTilePath(activeRoom),
            position: [0, DEFAULT_FLOOR_Y, 1.5],
            label: activeRoom.name,
          },
        ];

        setRooms((prev) => [...prev, newRoom]);
        setTimeout(() => {
          setActiveRoomId(newRoom.id);
        }, 40);
      }
    },
    [rooms, activeRoom, handleRoomJump]
  );

  const handleStepRoom = useCallback(
    (delta: number) => {
      const len = rooms.length;
      const nextIdx = (activeRoomIndex + delta + len) % len;
      handleRoomJump(rooms[nextIdx].id);
    },
    [activeRoomIndex, rooms, handleRoomJump]
  );

  // Director's Cut Timer
  useEffect(() => {
    if (!directorMode || directorPaused || isTransitioning) return;

    const startTime = performance.now();
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = (elapsed / DIRECTOR_ACT_DURATION_MS) * 100;
      setDirectorProgressPct(Math.min(100, pct));

      if (elapsed >= DIRECTOR_ACT_DURATION_MS) {
        window.clearInterval(interval);
        setDirectorProgressPct(0);
        const nextRoom = rooms[(activeRoomIndex + 1) % rooms.length];
        if (nextRoom) {
          const portal = activeRoom.hotspots.find(
            (h) => h.target === nextRoom.id
          );
          handleRoomJump(nextRoom.id, portal?.position);
        }
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [
    directorMode,
    directorPaused,
    isTransitioning,
    activeRoomIndex,
    activeRoom,
    rooms,
    handleRoomJump,
  ]);

  // Live Co-Browsing Host / Guest Sync
  const handleStartHostSession = useCallback(() => {
    const code = `MNR-${Math.floor(1000 + Math.random() * 9000)}`;
    setSessionCode(code);
    setCoBrowseRole("host");
    setDirectorMode(false);
  }, []);

  const handleJoinGuestSession = useCallback((code: string) => {
    setSessionCode(code.toUpperCase());
    setCoBrowseRole("guest");
    setGuestFollowing(true);
    setDirectorMode(false);
  }, []);

  const handleLeaveCoBrowse = useCallback(() => {
    setCoBrowseRole(null);
    setSessionCode(null);
    setRemoteGuestPose(null);
    setAdvisorPing(null);
    setPingMode(false);
  }, []);

  useEffect(() => {
    if (coBrowseRole !== "host" || !sessionCode) return;

    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(`manara-tour-${sessionCode}`)
        : null;

    const broadcastState = () => {
      const pose = engineRef.current?.getCameraPose() ?? {
        yawDeg: 0,
        pitchDeg: 0,
        fov: 74,
      };
      const payload: LiveTourSessionState = {
        code: sessionCode,
        propertyId: property.id,
        roomId: activeRoomId,
        yawDeg: pose.yawDeg,
        pitchDeg: pose.pitchDeg,
        fov: pose.fov,
        atmosphereValue,
        ping: advisorPing,
        updatedAt: Date.now(),
        hostActive: true,
      };
      channel?.postMessage(payload);
      void fetch("/api/tour-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    };

    broadcastState();
    const timer = window.setInterval(broadcastState, 420);

    return () => {
      window.clearInterval(timer);
      channel?.close();
    };
  }, [
    coBrowseRole,
    sessionCode,
    property.id,
    activeRoomId,
    atmosphereValue,
    advisorPing,
  ]);

  useEffect(() => {
    if (coBrowseRole !== "guest" || !sessionCode) return;

    const applyIncoming = (incoming: LiveTourSessionState | null) => {
      if (!incoming) return;
      if (incoming.ping) setAdvisorPing(incoming.ping);
      if (!guestFollowing) {
        setRemoteGuestPose(null);
        return;
      }

      setAtmosphereValue(incoming.atmosphereValue);
      setRemoteGuestPose({
        yawDeg: incoming.yawDeg,
        pitchDeg: incoming.pitchDeg,
        fov: incoming.fov,
      });

      if (incoming.roomId && incoming.roomId !== activeRoomId) {
        handleRoomJump(incoming.roomId);
      }
    };

    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(`manara-tour-${sessionCode}`)
        : null;

    if (channel) {
      channel.onmessage = (event: MessageEvent<LiveTourSessionState>) => {
        applyIncoming(event.data);
      };
    }

    const poll = window.setInterval(async () => {
      try {
        const res = await fetch(
          `/api/tour-session?code=${encodeURIComponent(sessionCode)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          session?: LiveTourSessionState | null;
        };
        applyIncoming(data.session ?? null);
      } catch {}
    }, 650);

    return () => {
      window.clearInterval(poll);
      channel?.close();
    };
  }, [
    coBrowseRole,
    sessionCode,
    guestFollowing,
    activeRoomId,
    handleRoomJump,
  ]);

  const handleDropLaserPing = useCallback(
    (pt: [number, number, number]) => {
      const nextPing: AdvisorLaserPing = {
        id: Date.now(),
        position: pt,
        label: isArabic ? "إشارة المستشار" : "Advisor Pointer",
      };
      setAdvisorPing(nextPing);
      setPingMode(false);
      window.setTimeout(() => {
        setAdvisorPing((prev) => (prev?.id === nextPing.id ? null : prev));
      }, 7000);
    },
    [isArabic]
  );

  // 3D Floor Laser Ruler
  const handleMeasureClick = useCallback(
    (pt: [number, number, number]) => {
      if (!measureAnchor) {
        setMeasureAnchor(pt);
        return;
      }
      const dx = pt[0] - measureAnchor[0];
      const dz = pt[2] - measureAnchor[2];
      const distMeters = Math.hypot(dx, dz) * METERS_PER_WORLD_UNIT;
      const newMeasurement: LaserMeasurement = {
        id: `m-${Date.now()}`,
        start: measureAnchor,
        end: pt,
        distanceMeters: distMeters,
      };
      setMeasurementsByRoom((prev) => ({
        ...prev,
        [activeRoom.id]: [...(prev[activeRoom.id] ?? []), newMeasurement],
      }));
      setMeasureAnchor(null);
    },
    [measureAnchor, activeRoom.id]
  );

  // Fullscreen & Keyboard Shortcuts
  const toggleFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return;
    try {
      if (!document.fullscreenElement) {
        await rootRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {}
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleStepRoom(isArabic ? -1 : 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleStepRoom(isArabic ? 1 : -1);
      } else if (e.key === "+" || e.key === "=") {
        engineRef.current?.zoomIn();
      } else if (e.key === "-") {
        engineRef.current?.zoomOut();
      } else if (e.key.toLowerCase() === "i") {
        togglePanel("info");
      } else if (e.key.toLowerCase() === "h") {
        setZenMode((v) => !v);
      } else if (e.key.toLowerCase() === "f") {
        void toggleFullscreen();
      } else if (e.key === "Escape") {
        setMeasureAnchor(null);
        setPingMode(false);
        setActivePanel(null);
        setDirectorMode(false);
        setZenMode(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleStepRoom, isArabic, toggleFullscreen, togglePanel]);

  const handleShareExactView = useCallback(async () => {
    if (typeof window === "undefined") return;
    const yaw = engineRef.current?.getCameraYawDeg() ?? 0;
    const url = `${window.location.origin}/tour/${property.id}?room=${encodeURIComponent(
      activeRoom.id
    )}&yaw=${yaw}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedView(true);
      setTimeout(() => setCopiedView(false), 2400);
    } catch {}
  }, [property.id, activeRoom.id]);

  const formatPriceAed = useCallback(
    (aed: number) => formatPrice(aed, locale),
    [formatPrice, locale]
  );

  const whatsappText = encodeURIComponent(
    isArabic
      ? `مرحباً، أتجول الآن في الجولة الافتراضية 360° لعقار "${property.title.ar}" (${property.code}) وأرغب بحجز معاينة خاصة.`
      : `Hello MANARA Private Office, I am exploring the 360° Spatial Walkthrough of "${property.title.en}" (${property.code}) and would like to arrange a private viewing.`
  );
  const whatsappUrl = `https://wa.me/97145550199?text=${whatsappText}`;

  return (
    <div
      ref={rootRef}
      dir={isArabic ? "rtl" : "ltr"}
      className="relative h-dvh w-screen overflow-hidden bg-espresso text-travertine"
    >
      {/* Full-Viewport 3D Spatial Engine */}
      <ManaraSpatialEngine
        rooms={rooms}
        activeRoomId={activeRoomId}
        activeTilePathOverride={activeStyleTileOverride}
        onActiveRoomChange={setActiveRoomId}
        locale={locale}
        directorMode={directorMode && !directorPaused}
        onUserInterruptDirector={() => setDirectorPaused(true)}
        atmosphereValue={atmosphereValue}
        showMaterialPins={showMaterialPins}
        showFurnitureTags={showFurnitureTags}
        formatPriceAed={formatPriceAed}
        measureMode={measureMode}
        measureUnit={measureUnit}
        measureAnchor={measureAnchor}
        measurements={activeRoomMeasurements}
        onMeasureClick={handleMeasureClick}
        remoteGuestPose={
          coBrowseRole === "guest" && guestFollowing ? remoteGuestPose : null
        }
        advisorPing={advisorPing}
        pingMode={pingMode}
        onDropLaserPing={handleDropLaserPing}
        initialYawDeg={parsedInitialYaw}
        engineRef={engineRef}
        onTransitionStateChange={setIsTransitioning}
        onHotspotNavigate={handleHotspotNavigate}
        className="h-full w-full"
      />

      {/* Subtle Cinema Vignettes */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-espresso/65 via-espresso/20 to-transparent" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-espresso/75 via-espresso/25 to-transparent" />

      {/* Active Live Co-Browsing Status Pill */}
      {coBrowseRole && sessionCode && !zenMode && (
        <div className="pointer-events-none fixed inset-x-4 top-20 z-30 flex justify-center">
          <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-bronze/55 bg-espresso/90 px-4 py-1.5 text-xs text-travertine shadow-xl backdrop-blur-xl">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-medium">
              {coBrowseRole === "host"
                ? isArabic
                  ? `بث مباشر · ${sessionCode}`
                  : `Live Hosting · ${sessionCode}`
                : guestFollowing
                  ? isArabic
                    ? `متزامن مع المستشار · ${sessionCode}`
                    : `Synced with Advisor · ${sessionCode}`
                  : isArabic
                    ? `وضع حر · ${sessionCode}`
                    : `Free Look · ${sessionCode}`}
            </span>
            <button
              type="button"
              onClick={() => togglePanel("cobrowse")}
              className="rounded-full bg-bronze/30 px-2.5 py-0.5 text-[10px] text-sand hover:bg-bronze cursor-pointer"
            >
              {isArabic ? "إدارة" : "Manage"}
            </button>
          </div>
        </div>
      )}

      {/* Zen Mode Floating Exit Pill */}
      {zenMode && (
        <button
          type="button"
          onClick={() => setZenMode(false)}
          className="fixed top-5 end-5 z-40 inline-flex items-center gap-2 rounded-full border border-bronze/45 bg-espresso/85 px-4 py-2 text-xs font-medium text-travertine backdrop-blur-xl transition hover:border-bronze-light cursor-pointer"
        >
          <ArchEyeIcon className="h-4 w-4 text-bronze-light" />
          <span>{isArabic ? "إظهار التحكم" : "Show Controls"}</span>
        </button>
      )}

      {/* TOP FLOATING MINIMAL HEADER — Clean Unobstructed Architecture */}
      <header
        className={`fixed inset-x-3 top-3 z-30 flex items-center justify-between gap-2 transition-all duration-500 sm:inset-x-6 sm:top-5 ${
          zenMode
            ? "pointer-events-none -translate-y-6 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <Link
          href={`/property/${property.id}`}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-travertine/18 bg-espresso/78 px-3.5 text-xs font-medium text-travertine backdrop-blur-xl transition hover:border-bronze-light hover:bg-espresso/95 sm:h-11 sm:px-4"
        >
          <ArchArrowLeft
            className={`h-4 w-4 text-bronze-light ${
              isArabic ? "rotate-180" : ""
            }`}
          />
          <span className="hidden sm:inline">
            {isArabic ? "العودة للعقار" : "Residence"}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-travertine/18 bg-espresso/78 px-3 text-xs font-medium text-travertine backdrop-blur-xl transition hover:border-bronze-light cursor-pointer sm:h-11 sm:px-3.5"
          >
            <LanguageMeridianIcon className="h-3.5 w-3.5 text-bronze-light" />
            <span>{isArabic ? "EN" : "العربية"}</span>
          </button>

          <button
            type="button"
            onClick={() => togglePanel("info")}
            className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-medium backdrop-blur-xl transition cursor-pointer sm:h-11 sm:px-4 ${
              activePanel === "info"
                ? "border-bronze-light bg-bronze text-travertine"
                : "border-travertine/18 bg-espresso/78 text-travertine hover:border-bronze-light"
            } ${guidePulse(activeGuideKey === "live")}`}
          >
            <ArchInfoIcon className="h-4 w-4" />
            <span className="hidden md:inline">
              {isArabic ? "تفاصيل العقار" : "Residence Info"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setZenMode(true)}
            aria-label={isArabic ? "إخفاء الواجهة" : "Hide HUD"}
            title={isArabic ? "إخفاء الواجهة (H)" : "Zen Mode (H)"}
            className="hidden h-11 w-11 items-center justify-center rounded-full border border-travertine/18 bg-espresso/78 text-travertine backdrop-blur-xl transition hover:border-bronze-light lg:inline-flex cursor-pointer"
          >
            <ArchEyeSlashIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label={isArabic ? "ملء الشاشة" : "Toggle Fullscreen"}
            title={isArabic ? "ملء الشاشة (F)" : "Fullscreen (F)"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-travertine/18 bg-espresso/78 text-travertine backdrop-blur-xl transition hover:border-bronze-light cursor-pointer sm:h-11 sm:w-11"
          >
            {isFullscreen ? (
              <ArchExitFullscreenIcon className="h-4 w-4 text-bronze-light" />
            ) : (
              <ArchFullscreenIcon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* SIGNATURE EXPERIENCE OVERLAYS */}
      {!zenMode &&
        activePanel === "style" &&
        activeRoom.styleVariants &&
        activeRoom.styleVariants.length > 0 && (
          <FurnitureStylePopover
            variants={activeRoom.styleVariants}
            activeTilePath={effectiveActiveTilePath}
            onSelectVariant={handleSelectStyleVariant}
            onClose={() => setActivePanel(null)}
            locale={locale}
            isArabic={isArabic}
          />
        )}

      {!zenMode && activePanel === "atmosphere" && (
        <AtmospherePopover
          value={atmosphereValue}
          onChange={setAtmosphereValue}
          onClose={() => setActivePanel(null)}
          isArabic={isArabic}
        />
      )}

      {!zenMode && directorMode && (
        <DirectorsCutBar
          room={activeRoom}
          roomIndex={activeRoomIndex}
          totalRooms={rooms.length}
          progressPct={directorProgressPct}
          paused={directorPaused}
          onTogglePause={() => setDirectorPaused((v) => !v)}
          onExit={() => {
            setDirectorMode(false);
            setDirectorPaused(false);
          }}
          locale={locale}
          isArabic={isArabic}
        />
      )}

      {!zenMode && activePanel === "measure" && (
        <LaserRulerPanel
          unit={measureUnit}
          onUnitChange={setMeasureUnit}
          hasAnchor={Boolean(measureAnchor)}
          measurements={activeRoomMeasurements}
          onDeleteMeasurement={(id) =>
            setMeasurementsByRoom((prev) => ({
              ...prev,
              [activeRoom.id]: (prev[activeRoom.id] ?? []).filter(
                (m) => m.id !== id
              ),
            }))
          }
          onClearAll={() => {
            setMeasureAnchor(null);
            setMeasurementsByRoom((prev) => ({
              ...prev,
              [activeRoom.id]: [],
            }));
          }}
          onClose={() => {
            setMeasureAnchor(null);
            setActivePanel(null);
          }}
          isArabic={isArabic}
        />
      )}

      {!zenMode && activePanel === "cobrowse" && (
        <CoBrowsePopover
          role={coBrowseRole}
          sessionCode={sessionCode}
          guestFollowing={guestFollowing}
          pingMode={pingMode}
          onStartHost={handleStartHostSession}
          onJoinGuest={handleJoinGuestSession}
          onLeaveSession={handleLeaveCoBrowse}
          onToggleGuestFollow={() => setGuestFollowing((v) => !v)}
          onTogglePingMode={() => setPingMode((v) => !v)}
          onClose={() => setActivePanel(null)}
          propertyId={property.id}
          isArabic={isArabic}
        />
      )}

      {/* COLLAPSIBLE RESIDENCE INFO DRAWER */}
      {activePanel === "info" && !zenMode && (
        <aside className="fixed end-4 top-20 z-30 w-[min(360px,calc(100vw-2rem))] rounded-3xl border border-bronze/30 bg-espresso/90 p-5 text-travertine shadow-[0_32px_90px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:end-6 sm:top-22">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-bronze-light">
                {property.code} · {property.enclave[locale]}
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-normal text-travertine">
                {property.title[locale]}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActivePanel(null)}
              aria-label={isArabic ? "إغلاق" : "Close"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-travertine/15 text-sand/70 transition hover:border-bronze-light hover:text-travertine cursor-pointer"
            >
              <ArchCloseIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 rounded-2xl border border-travertine/12 bg-travertine/[0.04] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-sand/65">
                {isArabic ? "السعر الاسترشادي" : "Guide Price"}
              </span>
              <div className="flex items-center gap-1">
                {CURRENCIES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                      currency === code
                        ? "bg-bronze text-travertine"
                        : "text-sand/60 hover:text-travertine"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="font-editorial text-2xl font-semibold text-travertine tabular-nums">
                {formatPrice(property.priceAed, locale)}
              </span>
              <span className="text-xs font-medium text-bronze-light">
                {isArabic
                  ? `عائد ~${property.estimatedYieldPct}%`
                  : `~${property.estimatedYieldPct}% Yield`}
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-travertine/10 bg-travertine/[0.03] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[10px] text-sand/60">
                <ArchSuiteIcon className="h-3.5 w-3.5 text-bronze-light" />
                <span>{isArabic ? "الغرف" : "Beds"}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-travertine">
                {property.beds}
              </p>
            </div>
            <div className="rounded-xl border border-travertine/10 bg-travertine/[0.03] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[10px] text-sand/60">
                <ArchBathIcon className="h-3.5 w-3.5 text-bronze-light" />
                <span>{isArabic ? "الحمامات" : "Baths"}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-travertine">
                {property.baths}
              </p>
            </div>
            <div className="rounded-xl border border-travertine/10 bg-travertine/[0.03] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[10px] text-sand/60">
                <ArchAreaIcon className="h-3.5 w-3.5 text-bronze-light" />
                <span>{isArabic ? "المساحة" : "Area"}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-travertine tabular-nums">
                {property.areaSqFt.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              href={`/property/${property.id}#book`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-travertine px-4 py-2.5 text-xs font-semibold text-espresso transition hover:bg-sand"
            >
              <span>{isArabic ? "احجز معاينة" : "Book Viewing"}</span>
              <ArchArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-bronze/55 bg-bronze/18 px-4 py-2.5 text-xs font-medium text-travertine transition hover:bg-bronze/35"
            >
              <ArchWhatsAppIcon className="h-4 w-4 text-bronze-light" />
              <span>{isArabic ? "واتساب" : "WhatsApp"}</span>
            </a>
          </div>

          <div className="mt-4 border-t border-travertine/10 pt-3.5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-sand/55">
              {isArabic ? "استكشف جولات 360° أخرى" : "Switch Residence Tour"}
            </p>
            <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
              {properties.slice(0, 5).map((item) => {
                const isCurrent = item.id === property.id;
                return (
                  <Link
                    key={item.id}
                    href={`/tour/${item.id}`}
                    className={`shrink-0 rounded-full border px-3 py-1 text-[11px] transition ${
                      isCurrent
                        ? "border-bronze-light bg-bronze/25 text-travertine"
                        : "border-travertine/15 text-sand/70 hover:border-bronze/50 hover:text-travertine"
                    }`}
                  >
                    {item.code}
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      )}

      {/* ONE-TIME STEP-BY-STEP INTERACTIVE ONBOARDING GUIDE */}
      {showOnboarding && !zenMode && (
        <TourOnboardingGuide
          stepIndex={onboardingStep}
          onStepChange={setOnboardingStep}
          onFinish={handleFinishOnboarding}
          locale={locale}
          isArabic={isArabic}
        />
      )}

      {/* BOTTOM FLOATING ROOM FILMSTRIP + EXPERIENCE BAR */}
      <footer
        className={`fixed inset-x-3 bottom-3 z-30 flex flex-col items-center gap-2 pb-[env(safe-area-inset-bottom)] transition-all duration-500 sm:inset-x-6 sm:bottom-5 lg:flex-row lg:items-end lg:justify-between ${
          zenMode
            ? "pointer-events-none translate-y-8 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        {/* Visual Room Filmstrip */}
        <div
          className={`flex w-full max-w-xl items-center gap-1.5 rounded-full border border-travertine/16 bg-espresso/82 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:gap-2 ${guidePulse(
            activeGuideKey === "rooms"
          )}`}
        >
          <button
            type="button"
            onClick={() => handleStepRoom(-1)}
            aria-label={isArabic ? "الغرفة السابقة" : "Previous Room"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-travertine/14 bg-travertine/[0.04] text-travertine transition hover:border-bronze-light hover:text-bronze-light cursor-pointer"
          >
            {isArabic ? (
              <ArchChevronRight className="h-4 w-4" />
            ) : (
              <ArchChevronLeft className="h-4 w-4" />
            )}
          </button>

          <div
            data-lenis-prevent
            className="flex flex-1 items-center gap-1.5 overflow-x-auto px-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {rooms.map((room) => {
              const isCurrent = room.id === activeRoom.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => handleRoomJump(room.id)}
                  className={`group flex shrink-0 items-center gap-2.5 rounded-full border pe-3.5 ps-1.5 py-1 transition-all cursor-pointer ${
                    isCurrent
                      ? "border-bronze-light bg-bronze/25 text-travertine shadow-[0_8px_22px_rgba(166,124,82,0.3)]"
                      : "border-transparent bg-travertine/[0.04] text-sand/75 hover:border-travertine/20 hover:bg-travertine/[0.08] hover:text-travertine"
                  }`}
                >
                  <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-travertine/20 bg-espresso">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getRoomThumbUrl(room)}
                      alt={room.name[locale]}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </span>
                  <span className="flex flex-col text-start">
                    <span className="text-[11px] font-medium leading-tight whitespace-nowrap">
                      {room.name[locale]}
                    </span>
                    <span className="font-mono text-[9px] text-bronze-light/85">
                      {room.index}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleStepRoom(1)}
            aria-label={isArabic ? "الغرفة التالية" : "Next Room"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-travertine/14 bg-travertine/[0.04] text-travertine transition hover:border-bronze-light hover:text-bronze-light cursor-pointer"
          >
            {isArabic ? (
              <ArchChevronLeft className="h-4 w-4" />
            ) : (
              <ArchChevronRight className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* MANARA Signature Experience Bar */}
        <div className="flex max-w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-travertine/16 bg-espresso/84 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* Furniture Style & Color Design Switcher */}
          {activeRoom.styleVariants && activeRoom.styleVariants.length > 0 && (
            <button
              type="button"
              onClick={() => togglePanel("style")}
              title={
                isArabic
                  ? "تغيير ألوان وتصميم الأثاث"
                  : "Switch Furniture & Color Style"
              }
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition cursor-pointer sm:h-10 sm:px-3 ${
                activePanel === "style" || Boolean(activeStyleTileOverride)
                  ? "border border-bronze/60 bg-bronze/30 text-bronze-light"
                  : "text-sand/85 hover:bg-travertine/10 hover:text-travertine"
              } ${guidePulse(activeGuideKey === "style")}`}
            >
              <ArchPaletteIcon className="h-4 w-4" />
              <span className="hidden xl:inline">
                {isArabic ? "الألوان" : "Style"}
              </span>
            </button>
          )}

          {/* Furniture Pieces Details Toggle */}
          <button
            type="button"
            onClick={() => setShowFurnitureTags((v) => !v)}
            title={
              isArabic
                ? "إظهار/إخفاء تفاصيل قطع الأثاث"
                : "Toggle Furniture Piece Details"
            }
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition cursor-pointer sm:h-10 sm:px-3 ${
              showFurnitureTags
                ? "border border-bronze/60 bg-bronze/30 text-bronze-light"
                : "text-sand/85 hover:bg-travertine/10 hover:text-travertine"
            } ${guidePulse(activeGuideKey === "furniture")}`}
          >
            <ArchFurnitureIcon className="h-4 w-4" />
            <span className="hidden xl:inline">
              {isArabic ? "الأثاث" : "Furniture"}
            </span>
          </button>

          {/* Dubai Live Atmosphere */}
          <button
            type="button"
            onClick={() => togglePanel("atmosphere")}
            title={isArabic ? "إضاءة دبي الحية" : "Dubai Live Atmosphere"}
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition cursor-pointer sm:h-10 sm:px-3 ${
              activePanel === "atmosphere" || atmosphereValue > 0
                ? "border border-bronze/55 bg-bronze/30 text-bronze-light"
                : "text-sand/85 hover:bg-travertine/10 hover:text-travertine"
            } ${guidePulse(activeGuideKey === "atmosphere")}`}
          >
            <ArchAtmosphereIcon className="h-4 w-4" />
            <span className="hidden 2xl:inline">
              {isArabic ? "الإضاءة" : "Light"}
            </span>
          </button>

          {/* Director's Cut Cinema Tour */}
          <button
            type="button"
            onClick={() => {
              setActivePanel(null);
              setDirectorPaused(false);
              setDirectorProgressPct(0);
              setDirectorMode((v) => !v);
            }}
            title={
              isArabic ? "جولة المخرج السينمائية" : "Director's Cut Walkthrough"
            }
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition cursor-pointer sm:h-10 sm:px-3 ${
              directorMode
                ? "bg-bronze text-travertine"
                : "text-sand/85 hover:bg-travertine/10 hover:text-travertine"
            } ${guidePulse(activeGuideKey === "atmosphere")}`}
          >
            <ArchDirectorIcon className="h-4 w-4" />
            <span className="hidden 2xl:inline">
              {isArabic ? "سينما" : "Cinema"}
            </span>
          </button>

          {/* 3D Floor Laser Ruler */}
          <button
            type="button"
            onClick={() => togglePanel("measure")}
            title={isArabic ? "قياس بالليزر 3D" : "3D Floor Laser Ruler"}
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition cursor-pointer sm:h-10 sm:px-3 ${
              measureMode || activeRoomMeasurements.length > 0
                ? "border border-bronze/55 bg-bronze/30 text-bronze-light"
                : "text-sand/85 hover:bg-travertine/10 hover:text-travertine"
            } ${guidePulse(activeGuideKey === "measure")}`}
          >
            <ArchRulerIcon className="h-4 w-4" />
            <span className="hidden 2xl:inline">
              {isArabic ? "قياس" : "Measure"}
            </span>
          </button>

          {/* Material & Craftsmanship Secrets */}
          <button
            type="button"
            onClick={() => setShowMaterialPins((v) => !v)}
            title={
              isArabic ? "أسرار التصميم والمواد" : "Design & Material Secrets"
            }
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition cursor-pointer sm:h-10 sm:px-3 ${
              showMaterialPins
                ? "border border-bronze/55 bg-bronze/30 text-bronze-light"
                : "text-sand/85 hover:bg-travertine/10 hover:text-travertine"
            } ${guidePulse(activeGuideKey === "measure")}`}
          >
            <ArchMaterialPinIcon className="h-4 w-4" />
          </button>

          {/* Live Co-Browsing Viewing Room */}
          <button
            type="button"
            onClick={() => togglePanel("cobrowse")}
            title={
              isArabic
                ? "جولة مشتركة مباشرة مع المستشار"
                : "Live Private Viewing Room"
            }
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition cursor-pointer sm:h-10 sm:px-3 ${
              coBrowseRole || activePanel === "cobrowse"
                ? "bg-bronze text-travertine"
                : "text-sand/85 hover:bg-travertine/10 hover:text-travertine"
            } ${guidePulse(activeGuideKey === "live")}`}
          >
            {coBrowseRole ? (
              <ArchBroadcastIcon className="h-4 w-4 animate-pulse" />
            ) : (
              <ArchCoBrowseIcon className="h-4 w-4" />
            )}
          </button>

          <span className="mx-0.5 h-5 w-px shrink-0 bg-travertine/15" />

          {/* Zoom + / - & Share & Replay Guide */}
          <button
            type="button"
            onClick={() => engineRef.current?.zoomIn()}
            aria-label={isArabic ? "تكبير" : "Zoom In"}
            className="hidden h-10 w-9 shrink-0 items-center justify-center rounded-full text-travertine transition hover:bg-travertine/10 hover:text-bronze-light sm:flex cursor-pointer"
          >
            <ArchPlusIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.zoomOut()}
            aria-label={isArabic ? "تصغير" : "Zoom Out"}
            className="hidden h-10 w-9 shrink-0 items-center justify-center rounded-full text-travertine transition hover:bg-travertine/10 hover:text-bronze-light sm:flex cursor-pointer"
          >
            <ArchMinusIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => void handleShareExactView()}
            aria-label={isArabic ? "مشاركة هذه الزاوية" : "Share This View"}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-bronze/40 bg-bronze/15 px-2.5 text-xs font-medium text-travertine transition hover:bg-bronze/35 cursor-pointer sm:h-10 sm:px-3"
          >
            {copiedView ? (
              <ArchCheckIcon className="h-3.5 w-3.5 text-bronze-light" />
            ) : (
              <ArchShareIcon className="h-3.5 w-3.5 text-bronze-light" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setOnboardingStep(0);
              setShowOnboarding(true);
            }}
            aria-label={isArabic ? "شرح الأزرار" : "Tour Guide"}
            title={isArabic ? "إعادة عرض شرح الأزرار" : "Replay Button Guide"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sand/80 transition hover:bg-travertine/10 hover:text-bronze-light cursor-pointer sm:h-10"
          >
            <ArchHelpIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.resetView()}
            aria-label={isArabic ? "إعادة ضبط الكاميرا" : "Reset Camera"}
            className="hidden h-10 w-9 shrink-0 items-center justify-center rounded-full text-sand/80 transition hover:bg-travertine/10 hover:text-bronze-light md:flex cursor-pointer"
          >
            <Spatial360Icon className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
