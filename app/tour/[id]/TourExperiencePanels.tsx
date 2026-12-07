"use client";

import { useState } from "react";
import {
  getThumbUrlForTilePath,
  type TourRoomNode,
  type TourStyleVariant,
} from "../../data/tourManifest";
import type { LaserMeasurement } from "../../components/tour/ManaraSpatialEngine";
import {
  ArchAtmosphereIcon,
  ArchBroadcastIcon,
  ArchCheckIcon,
  ArchCloseIcon,
  ArchCopyIcon,
  ArchDirectorIcon,
  ArchLaserIcon,
  ArchPaletteIcon,
  ArchPauseIcon,
  ArchPlayIcon,
  ArchRulerIcon,
  ArchTrashIcon,
} from "../../components/ui/ArchitecturalIcons";

/* ============================================================================
   1. DUBAI LIVE ATMOSPHERE POPOVER (Morning -> Golden Hour -> Twilight)
   ============================================================================ */
export function AtmospherePopover({
  value,
  onChange,
  onClose,
  isArabic,
}: {
  value: number;
  onChange: (next: number) => void;
  onClose: () => void;
  isArabic: boolean;
}) {
  const presets = [
    { val: 0, en: "Morning", ar: "الصباح" },
    { val: 50, en: "Golden Hour", ar: "الغروب الذهبي" },
    { val: 100, en: "Twilight", ar: "المساء" },
  ];

  const activeLabel =
    value < 25
      ? isArabic
        ? "ضوء الصباح النقي"
        : "Crisp Dubai Morning"
      : value < 75
        ? isArabic
          ? "إضاءة الغروب الذهبي"
          : "Golden Hour Glow"
        : isArabic
          ? "أجواء المساء الدافئة"
          : "Intimate Dubai Twilight";

  return (
    <div className="fixed bottom-36 end-3 z-35 max-h-[52dvh] w-[min(320px,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl border border-bronze/40 bg-espresso/92 p-4 text-travertine shadow-[0_28px_75px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:end-6 lg:bottom-24">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ArchAtmosphereIcon className="h-4 w-4 text-bronze-light" />
          <span className="text-xs font-semibold text-travertine">
            {isArabic ? "إضاءة دبي الحية" : "Dubai Live Atmosphere"}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-travertine/15 text-sand/70 hover:border-bronze-light hover:text-travertine cursor-pointer"
        >
          <ArchCloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-2 text-[11px] text-bronze-light">{activeLabel}</p>

      <div className="mt-3">
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-1.5 w-full accent-[#C9A67E] cursor-pointer"
        />
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {presets.map((p) => {
            const active = Math.abs(value - p.val) <= 15;
            return (
              <button
                key={p.val}
                type="button"
                onClick={() => onChange(p.val)}
                className={`rounded-full border px-2 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  active
                    ? "border-bronze-light bg-bronze text-travertine"
                    : "border-travertine/14 bg-travertine/[0.04] text-sand/80 hover:border-bronze/55"
                }`}
              >
                {isArabic ? p.ar : p.en}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. DIRECTOR'S CUT EDITORIAL DOCUMENTARY LOWER-THIRD BAR
   ============================================================================ */
export function DirectorsCutBar({
  room,
  roomIndex,
  totalRooms,
  progressPct,
  paused,
  onTogglePause,
  onExit,
  locale,
  isArabic,
}: {
  room: TourRoomNode;
  roomIndex: number;
  totalRooms: number;
  progressPct: number;
  paused: boolean;
  onTogglePause: () => void;
  onExit: () => void;
  locale: "en" | "ar";
  isArabic: boolean;
}) {
  return (
    <div className="fixed inset-x-3 bottom-36 z-30 flex justify-center sm:inset-x-6 lg:bottom-24">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-bronze/45 bg-espresso/88 px-5 py-4 text-travertine shadow-[0_28px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-bronze-light">
              <ArchDirectorIcon className="h-3.5 w-3.5" />
              <span>
                {isArabic
                  ? `جولة المخرج السينمائية · مشهد ${String(roomIndex + 1).padStart(2, "0")} / ${String(totalRooms).padStart(2, "0")}`
                  : `DIRECTOR'S CUT · ACT ${String(roomIndex + 1).padStart(2, "0")} / ${String(totalRooms).padStart(2, "0")}`}
              </span>
            </div>
            <h3 className="font-editorial mt-1 text-2xl font-normal text-travertine">
              {room.name[locale]}
            </h3>
            {room.story && (
              <p className="mt-1 text-xs leading-relaxed text-sand/85">
                {room.story[locale]}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePause}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-bronze/55 bg-bronze/25 text-travertine hover:bg-bronze cursor-pointer"
              aria-label={paused ? "Resume" : "Pause"}
            >
              {paused ? (
                <ArchPlayIcon className="h-4 w-4" />
              ) : (
                <ArchPauseIcon className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-travertine/18 text-sand/80 hover:border-bronze-light hover:text-travertine cursor-pointer"
              aria-label={isArabic ? "إيقاف العرض" : "Exit Director's Cut"}
            >
              <ArchCloseIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Hairline Cinema Progress Thread */}
        <div className="mt-3.5 h-0.5 w-full overflow-hidden rounded-full bg-travertine/12">
          <div
            className="h-full bg-bronze-light transition-[width] duration-150 ease-linear"
            style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. ARCHITECTURAL 3D LASER RULER PANEL
   ============================================================================ */
export function LaserRulerPanel({
  unit,
  onUnitChange,
  hasAnchor,
  measurements,
  onDeleteMeasurement,
  onClearAll,
  onClose,
  isArabic,
}: {
  unit: "m" | "ft";
  onUnitChange: (unit: "m" | "ft") => void;
  hasAnchor: boolean;
  measurements: LaserMeasurement[];
  onDeleteMeasurement: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
  isArabic: boolean;
}) {
  const formatVal = (meters: number) =>
    unit === "ft"
      ? `${(meters * 3.28084).toFixed(1)} ${isArabic ? "قدم" : "ft"}`
      : `${meters.toFixed(2)} ${isArabic ? "م" : "m"}`;

  return (
    <div className="fixed bottom-36 end-3 z-35 max-h-[52dvh] w-[min(320px,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl border border-bronze/40 bg-espresso/92 p-4 text-travertine shadow-[0_28px_75px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:end-6 lg:bottom-24">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ArchRulerIcon className="h-4 w-4 text-bronze-light" />
          <span className="text-xs font-semibold">
            {isArabic ? "مسطرة الليزر ثلاثية الأبعاد" : "3D Floor Laser Ruler"}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-travertine/15 text-sand/70 hover:border-bronze-light hover:text-travertine cursor-pointer"
        >
          <ArchCloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-2 rounded-xl border border-bronze/30 bg-bronze/15 px-3 py-2 text-[11px] text-sand">
        {hasAnchor
          ? isArabic
            ? "انقر النقطة الثانية على الأرضية لتثبيت القياس"
            : "Click the second point on the floor to lock distance"
          : isArabic
            ? "انقر على نقطتين فوق الأرضية لقياس المسافة بدقة"
            : "Click any two points on the floor to measure distance"}
      </p>

      {/* Unit Switcher */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-travertine/15 bg-travertine/[0.04] p-0.5">
          {(["m", "ft"] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => onUnitChange(u)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                unit === u
                  ? "bg-bronze text-travertine"
                  : "text-sand/70 hover:text-travertine"
              }`}
            >
              {u === "m"
                ? isArabic
                  ? "متر (m)"
                  : "Meters (m)"
                : isArabic
                  ? "قدم (ft)"
                  : "Feet (ft)"}
            </button>
          ))}
        </div>

        {measurements.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-[11px] text-sand/70 hover:text-red-300 cursor-pointer"
          >
            {isArabic ? "مسح الكل" : "Clear All"}
          </button>
        )}
      </div>

      {measurements.length > 0 && (
        <div className="mt-3 max-h-32 space-y-1.5 overflow-y-auto">
          {measurements.map((m, idx) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-xl border border-travertine/10 bg-travertine/[0.04] px-3 py-1.5 text-xs"
            >
              <span className="text-sand/75">
                {isArabic ? `قياس #${idx + 1}` : `Span #${idx + 1}`}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-bronze-light">
                  {formatVal(m.distanceMeters)}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteMeasurement(m.id)}
                  className="text-sand/50 hover:text-red-300 cursor-pointer"
                >
                  <ArchTrashIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   4. LIVE CO-BROWSING VIEWING ROOM POPOVER
   ============================================================================ */
export function CoBrowsePopover({
  role,
  sessionCode,
  guestFollowing,
  pingMode,
  onStartHost,
  onJoinGuest,
  onLeaveSession,
  onToggleGuestFollow,
  onTogglePingMode,
  onClose,
  propertyId,
  isArabic,
}: {
  role: "host" | "guest" | null;
  sessionCode: string | null;
  guestFollowing: boolean;
  pingMode: boolean;
  onStartHost: () => void;
  onJoinGuest: (code: string) => void;
  onLeaveSession: () => void;
  onToggleGuestFollow: () => void;
  onTogglePingMode: () => void;
  onClose: () => void;
  propertyId: string;
  isArabic: boolean;
}) {
  const [joinInput, setJoinInput] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  const inviteUrl =
    typeof window !== "undefined" && sessionCode
      ? `${window.location.origin}/tour/${propertyId}?session=${encodeURIComponent(
          sessionCode
        )}&role=guest`
      : "";

  const handleCopyInvite = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed bottom-36 end-3 z-35 max-h-[54dvh] w-[min(350px,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl border border-bronze/40 bg-espresso/92 p-4 text-travertine shadow-[0_28px_75px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:end-6 lg:bottom-24">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ArchBroadcastIcon className="h-4 w-4 text-bronze-light" />
          <span className="text-xs font-semibold">
            {isArabic ? "غرفة المعاينة المباشرة المشتركة" : "Live Private Viewing Room"}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-travertine/15 text-sand/70 hover:border-bronze-light hover:text-travertine cursor-pointer"
        >
          <ArchCloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {!role ? (
        <div className="mt-3 space-y-3">
          <p className="text-xs leading-relaxed text-sand/80">
            {isArabic
              ? "شارك رابط الجلسة مع مستشار العقار أو العميل ليتحرك المشهد والغرف والليزر لحظياً بينكما في نفس الوقت."
              : "Invite a buyer or advisor into a synchronized live walkthrough — camera angles, room glides, and 3D laser pointers sync in real time."}
          </p>

          <button
            type="button"
            onClick={onStartHost}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-bronze px-4 py-2.5 text-xs font-semibold text-travertine transition hover:bg-bronze-hover cursor-pointer"
          >
            <ArchBroadcastIcon className="h-4 w-4" />
            <span>
              {isArabic ? "بدء جلسة معاينة كـ مستضيف" : "Start Live Session as Host"}
            </span>
          </button>

          <div className="border-t border-travertine/12 pt-3">
            <label className="mb-1.5 block text-[11px] text-sand/65">
              {isArabic ? "أو انضم برمز جلسة موجود:" : "Or join an active session code:"}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                placeholder="MNR-4821"
                className="flex-1 rounded-full border border-travertine/18 bg-espresso/90 px-3.5 py-2 font-mono text-xs text-travertine placeholder:text-sand/35 focus:border-bronze-light focus:outline-none"
              />
              <button
                type="button"
                disabled={joinInput.trim().length < 4}
                onClick={() => onJoinGuest(joinInput.trim())}
                className="rounded-full border border-bronze/55 bg-bronze/20 px-4 py-2 text-xs font-semibold text-travertine transition hover:bg-bronze disabled:opacity-40 cursor-pointer"
              >
                {isArabic ? "انضمام" : "Join"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between rounded-2xl border border-bronze/40 bg-bronze/15 px-3.5 py-2.5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-bronze-light">
                {role === "host"
                  ? isArabic
                    ? "أنت المستضيف · بث حي"
                    : "HOSTING LIVE"
                  : isArabic
                    ? "متصل كضيف"
                    : "CONNECTED AS GUEST"}
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-travertine">
                {sessionCode}
              </p>
            </div>
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.85)]" />
          </div>

          {role === "host" ? (
            <>
              <button
                type="button"
                onClick={() => void handleCopyInvite()}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-travertine px-4 py-2.5 text-xs font-semibold text-espresso transition hover:bg-sand cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <ArchCheckIcon className="h-4 w-4 text-bronze" />
                    <span>
                      {isArabic ? "تم نسخ رابط الدعوة ✓" : "Invite Link Copied ✓"}
                    </span>
                  </>
                ) : (
                  <>
                    <ArchCopyIcon className="h-4 w-4" />
                    <span>
                      {isArabic
                        ? "نسخ رابط دعوة الضيف (افتحه في نافذة أخرى)"
                        : "Copy Guest Invite Link"}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onTogglePingMode}
                className={`flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition cursor-pointer ${
                  pingMode
                    ? "border-travertine bg-bronze text-travertine"
                    : "border-bronze/55 bg-bronze/15 text-sand hover:bg-bronze/35"
                }`}
              >
                <ArchLaserIcon className="h-4 w-4" />
                <span>
                  {pingMode
                    ? isArabic
                      ? "انقر على الأرضية للإشارة بالليزر..."
                      : "Click floor to drop Laser Ping..."
                    : isArabic
                      ? "إرسال مؤشر ليزر 3D للضيف"
                      : "Drop 3D Advisor Laser Ping"}
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onToggleGuestFollow}
              className={`flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                guestFollowing
                  ? "border-bronze-light bg-bronze text-travertine"
                  : "border-travertine/20 bg-travertine/10 text-sand hover:border-bronze-light"
              }`}
            >
              <span>
                {guestFollowing
                  ? isArabic
                    ? "متابعة كاميرا المستشار (اضغط للتحكم الحر)"
                    : "Following Advisor (Click to Take Control)"
                  : isArabic
                    ? "تحكم حر (اضغط للعودة لمتابعة المستشار)"
                    : "Free Look (Click to Resume Sync)"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onLeaveSession}
            className="w-full rounded-full border border-red-400/35 bg-red-500/10 py-2 text-xs font-medium text-red-200 transition hover:bg-red-500/25 cursor-pointer"
          >
            {isArabic ? "إنهاء الجلسة المباشرة" : "End Live Session"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   5. FURNITURE & INTERIOR COLOR STYLE SWITCHER POPOVER
   ============================================================================ */
export function FurnitureStylePopover({
  variants,
  activeTilePath,
  onSelectVariant,
  onClose,
  locale,
  isArabic,
}: {
  variants: TourStyleVariant[];
  activeTilePath: string;
  onSelectVariant: (variant: TourStyleVariant) => void;
  onClose: () => void;
  locale: "en" | "ar";
  isArabic: boolean;
}) {
  return (
    <div className="fixed bottom-36 end-3 z-35 max-h-[54dvh] w-[min(360px,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl border border-bronze/40 bg-espresso/92 p-4 text-travertine shadow-[0_28px_75px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:end-6 lg:bottom-24">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ArchPaletteIcon className="h-4 w-4 text-bronze-light" />
          <span className="text-xs font-semibold">
            {isArabic
              ? "تصميم وألوان الأثاث للغرفة"
              : "Interior Furniture & Color Design"}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-travertine/15 text-sand/70 hover:border-bronze-light hover:text-travertine cursor-pointer"
        >
          <ArchCloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-1.5 text-[11px] leading-relaxed text-sand/75">
        {isArabic
          ? "اختر طراز الأثاث أو لوحة الألوان ليتم تحويل الغرفة أمامك فورياً بنفس زاوية النظر."
          : "Select an interior palette or furniture collection to morph this room in place from the same viewpoint."}
      </p>

      {variants.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-bronze/35 bg-travertine/[0.03] px-4 py-5 text-center">
          <p className="text-xs font-medium text-travertine">
            {isArabic
              ? "لا توجد خيارات أثاث مضافة لهذه الغرفة حالياً"
              : "No alternate furniture styles for this room yet"}
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-sand/65">
            {isArabic
              ? "ستظهر تصاميم الأثاث وألوان الديكور البديلة هنا تلقائياً فور إضافتها لهذه الغرفة."
              : "Alternate decor and color palette options will appear here automatically once added for this space."}
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          {variants.map((variant) => {
            const cleanVariantPath = variant.tilePath.replace(/^\/+|\/+$/g, "");
            const isActive = cleanVariantPath === activeTilePath;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => onSelectVariant(variant)}
                className={`group flex w-full items-center gap-3 rounded-2xl border p-2 text-start transition cursor-pointer ${
                  isActive
                    ? "border-bronze-light bg-bronze/25 text-travertine shadow-[0_12px_28px_rgba(166,124,82,0.28)]"
                    : "border-travertine/12 bg-travertine/[0.04] text-sand/85 hover:border-bronze/55 hover:bg-travertine/[0.08]"
                }`}
              >
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-travertine/20 bg-espresso">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getThumbUrlForTilePath(variant.tilePath)}
                    alt={variant.name[locale]}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-travertine">
                    {variant.name[locale]}
                  </span>
                  <span className="block truncate text-[10px] text-sand/65">
                    {variant.subtitle[locale]}
                  </span>
                  <span className="mt-1.5 flex items-center gap-1.5">
                    {variant.palette.map((hex, idx) => (
                      <span
                        key={`${variant.id}-${hex}-${idx}`}
                        style={{ backgroundColor: hex }}
                        className="h-3 w-3 rounded-full border border-travertine/40"
                      />
                    ))}
                  </span>
                </span>

                {isActive && (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bronze text-travertine">
                    <ArchCheckIcon className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
