"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import gsap from "gsap";
import type {
  TourFurnitureItem,
  TourMaterialPin,
  TourPortalHotspot,
  TourRoomNode,
} from "../../data/tourManifest";
import {
  getRoomPreviewUrl,
  getRoomTileUrl,
  getTilesBaseUrl,
  resolveRoomTilePath,
} from "../../data/tourManifest";

export const DEFAULT_FLOOR_Y = -0.95;
/** Calibrated real-world scale: standard 1.52m tripod height / 0.95 floor plane = 1.60 m per world unit */
export const METERS_PER_WORLD_UNIT = 1.6;

type FaceKey = "r" | "l" | "u" | "d" | "f" | "b";

type FaceTransform = {
  position: [number, number, number];
  rotation: [number, number, number];
  sliceIndex: number;
};

const FACE_TRANSFORMS: Record<FaceKey, FaceTransform> = {
  r: { position: [1, 0, 0], rotation: [0, Math.PI / 2, 0], sliceIndex: 4 },
  l: { position: [-1, 0, 0], rotation: [0, -Math.PI / 2, 0], sliceIndex: 3 },
  d: { position: [0, 1, 0], rotation: [-Math.PI / 2, 0, 0], sliceIndex: 1 },
  u: { position: [0, -1, 0], rotation: [Math.PI / 2, 0, 0], sliceIndex: 5 },
  f: { position: [0, 0, 1], rotation: [0, 0, 0], sliceIndex: 2 },
  b: { position: [0, 0, -1], rotation: [0, Math.PI, 0], sliceIndex: 0 },
};

const FACE_KEYS: FaceKey[] = ["f", "r", "b", "l", "u", "d"];
const LEVEL_DIVISIONS: Record<number, number> = { 1: 1, 2: 2, 3: 4, 4: 8 };
const MAX_CONCURRENT_TILES = 4;

// Dubai Atmosphere Color Stops: Morning (0) -> Golden Hour (50) -> Twilight (100)
const COLOR_MORNING = new THREE.Color("#FFFFFF");
const COLOR_GOLDEN = new THREE.Color("#FFDFB8");
const COLOR_TWILIGHT = new THREE.Color("#96A7C2");

export function computeAtmosphereTint(value: number, target: THREE.Color): THREE.Color {
  const clamped = THREE.MathUtils.clamp(value, 0, 100);
  if (clamped <= 50) {
    return target.copy(COLOR_MORNING).lerp(COLOR_GOLDEN, clamped / 50);
  }
  return target.copy(COLOR_GOLDEN).lerp(COLOR_TWILIGHT, (clamped - 50) / 50);
}

export type TileStreamStats = {
  maxLoadedLevel: number;
  targetLod: number;
  loadedTiles: number;
  activeDownloads: number;
};

export type LaserMeasurement = {
  id: string;
  start: [number, number, number];
  end: [number, number, number];
  distanceMeters: number;
};

export type AdvisorLaserPing = {
  id: number;
  position: [number, number, number];
  label?: string;
};

export type CameraPose = {
  yawDeg: number;
  pitchDeg: number;
  fov: number;
};

type TileTask = {
  key: string;
  level: number;
  faceKey: FaceKey;
  x: number;
  y: number;
  tileY: number;
  divisions: number;
  worldCenter: THREE.Vector3;
  radius: number;
  priority: number;
};

type ActiveGlideTransition = {
  targetTilePath: string;
  walkDir: THREE.Vector3;
  inPlace: boolean;
  image: HTMLImageElement;
  progress: number;
  baseFov: number;
};

function disposeGroupResources(group: THREE.Object3D) {
  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const mat of materials) {
        const basic = mat as THREE.MeshBasicMaterial;
        if (basic.map) {
          basic.map.dispose();
        }
        mat.dispose();
      }
    }
  });
}

function buildFaceWorldMatrix(faceKey: FaceKey, radialScale: number): THREE.Matrix4 {
  const parentMatrix = new THREE.Matrix4().makeRotationX(Math.PI);
  const { position, rotation } = FACE_TRANSFORMS[faceKey];
  const faceMatrix = new THREE.Matrix4().compose(
    new THREE.Vector3(
      position[0] * radialScale,
      position[1] * radialScale,
      position[2] * radialScale
    ),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
    new THREE.Vector3(radialScale, radialScale, 1)
  );
  return parentMatrix.multiply(faceMatrix);
}

function buildPreviewCubeFaces(
  rootGroup: THREE.Group,
  previewImg: HTMLImageElement,
  tintColor: THREE.Color,
  opacity: number,
  renderOrder: number,
  radialScale = 1
) {
  rootGroup.rotation.x = Math.PI;
  const faceHeight = previewImg.height / 6;
  const faceWidth = previewImg.width;

  for (const faceKey of FACE_KEYS) {
    const { position, rotation, sliceIndex } = FACE_TRANSFORMS[faceKey];
    const fg = new THREE.Group();
    fg.position.set(
      position[0] * radialScale,
      position[1] * radialScale,
      position[2] * radialScale
    );
    fg.rotation.set(...rotation);
    fg.scale.set(radialScale, radialScale, 1);

    const canvas = document.createElement("canvas");
    canvas.width = faceWidth;
    canvas.height = faceHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(
        previewImg,
        0,
        sliceIndex * faceHeight,
        faceWidth,
        faceHeight,
        0,
        0,
        faceWidth,
        faceHeight
      );
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: tintColor.clone(),
      side: THREE.BackSide,
      transparent: opacity < 1,
      opacity,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.scale.set(2, 2, 1);
    mesh.renderOrder = renderOrder;
    fg.add(mesh);

    rootGroup.add(fg);
  }
}

function applyTintToGroup(group: THREE.Object3D, tintColor: THREE.Color) {
  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    const mat = mesh.material as THREE.MeshBasicMaterial | undefined;
    if (mat && mat.color) {
      mat.color.copy(tintColor);
    }
  });
}

function formatMeasurement(meters: number, unit: "m" | "ft", locale: "en" | "ar") {
  if (unit === "ft") {
    const feet = meters * 3.28084;
    return locale === "ar" ? `${feet.toFixed(1)} قدم` : `${feet.toFixed(1)} ft`;
  }
  return locale === "ar" ? `${meters.toFixed(2)} م` : `${meters.toFixed(2)} m`;
}

/**
 * Luxury circular Burnished Bronze & Deep Espresso nadir floor medallion
 * that conceals the 360° tripod beneath the viewer.
 */
function NadirMedallion() {
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 240);
    grad.addColorStop(0, "#1E1B18");
    grad.addColorStop(0.78, "#161412");
    grad.addColorStop(0.95, "#161412");
    grad.addColorStop(1, "rgba(22, 20, 18, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 242, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(201, 166, 126, 0.72)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 224, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(201, 166, 126, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 208, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#C9A67E";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy + 28);
    ctx.lineTo(cx - 6, cy - 42);
    ctx.moveTo(cx - 12, cy - 44);
    ctx.quadraticCurveTo(cx + 32, cy - 12, cx + 22, cy + 28);
    ctx.moveTo(cx - 32, cy + 28);
    ctx.lineTo(cx + 32, cy + 28);
    ctx.stroke();

    ctx.fillStyle = "#E6DEC8";
    ctx.font = "500 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("M A N A R A", cx, cy + 68);

    ctx.fillStyle = "rgba(201, 166, 126, 0.78)";
    ctx.font = "500 13px sans-serif";
    ctx.fillText("DUBAI · 360° SPATIAL", cx, cy + 98);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  if (!texture) return null;

  return (
    <mesh
      position={[0, -0.975, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={60}
    >
      <circleGeometry args={[0.26, 64]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/**
 * Flush floor-grounded Burnished Bronze architectural portal disc.
 */
function FloorPortalRing({
  hotspot,
  locale,
  isHovered,
  isSelected,
  editMode,
  hidden,
  onHover,
  onClickPortal,
  onDoubleClickPortal,
}: {
  hotspot: TourPortalHotspot;
  locale: "en" | "ar";
  isHovered: boolean;
  isSelected: boolean;
  editMode: boolean;
  hidden: boolean;
  onHover: (id: string | null) => void;
  onClickPortal: (hotspot: TourPortalHotspot) => void;
  onDoubleClickPortal: (hotspot: TourPortalHotspot) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const pulseMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      const targetScale = hidden ? 0.001 : isSelected ? 1.26 : isHovered ? 1.18 : 1.0;
      const next = THREE.MathUtils.lerp(
        groupRef.current.scale.x,
        targetScale,
        0.16
      );
      groupRef.current.scale.set(next, next, 1);
    }
    if (pulseRef.current && pulseMatRef.current) {
      const cycle = (t * 0.55) % 1;
      const s = 1 + cycle * 0.58;
      pulseRef.current.scale.set(s, s, 1);
      pulseMatRef.current.opacity = hidden
        ? 0
        : (1 - cycle) * (isSelected ? 0.65 : isHovered ? 0.45 : 0.24);
    }
  });

  if (hidden) return null;
  const showLabel = isHovered || (editMode && isSelected);

  return (
    <group
      ref={groupRef}
      position={hotspot.position}
      rotation={[-Math.PI / 2, 0, 0]}
      userData={{ target: hotspot.target, portalId: hotspot.id }}
    >
      {/* Floor contact shadow */}
      <mesh renderOrder={992}>
        <circleGeometry args={[0.105, 40]} />
        <meshBasicMaterial
          color="#0D0B0A"
          opacity={isSelected ? 0.42 : 0.26}
          transparent
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* Inner Alabaster footstep */}
      <mesh
        renderOrder={994}
        onClick={(e) => {
          e.stopPropagation();
          onClickPortal(hotspot);
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onDoubleClickPortal(hotspot);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(hotspot.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHover(null);
        }}
      >
        <circleGeometry args={[0.058, 40]} />
        <meshBasicMaterial
          color={isSelected ? "#C9A67E" : isHovered ? "#FAF8F4" : "#E6DEC8"}
          opacity={isSelected ? 0.52 : isHovered ? 0.42 : 0.22}
          transparent
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* Primary Burnished Bronze ring */}
      <mesh renderOrder={996}>
        <ringGeometry args={[0.058, 0.078, 48]} />
        <meshBasicMaterial
          color={isSelected ? "#FAF8F4" : isHovered ? "#FAF8F4" : "#C9A67E"}
          opacity={isSelected ? 1 : isHovered ? 0.96 : 0.88}
          transparent
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* Edit-mode selection outer halo */}
      {editMode && isSelected && (
        <mesh renderOrder={997}>
          <ringGeometry args={[0.105, 0.118, 48]} />
          <meshBasicMaterial
            color="#FAF8F4"
            opacity={0.9}
            transparent
            side={THREE.DoubleSide}
            depthTest={false}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Breathing outer ripple */}
      <mesh ref={pulseRef} renderOrder={995}>
        <ringGeometry args={[0.079, 0.088, 48]} />
        <meshBasicMaterial
          ref={pulseMatRef}
          color="#C9A67E"
          opacity={0.25}
          transparent
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* Center pinpoint */}
      <mesh renderOrder={998}>
        <circleGeometry args={[0.014, 24]} />
        <meshBasicMaterial
          color="#FAF8F4"
          opacity={isSelected || isHovered ? 1 : 0.85}
          transparent
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {showLabel && (
        <Html
          position={[0, 0, 0.12]}
          center
          zIndexRange={[30, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div
            dir={locale === "ar" ? "rtl" : "ltr"}
            className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11px] font-medium shadow-[0_14px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl ${
              editMode && isSelected
                ? "border-travertine bg-bronze text-travertine"
                : "border-bronze/55 bg-espresso/90 text-travertine"
            }`}
          >
            <span className="me-1.5 inline-block h-1.5 w-1.5 rounded-full bg-travertine align-middle" />
            {hotspot.label[locale]}
            {editMode && isSelected && (
              <span className="ms-2 opacity-80">
                {locale === "ar" ? "· اسحب للتحريك" : "· Drag to move"}
              </span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * Architectural Material & Craftsmanship Loupe Pin (Design Secrets).
 * Visually distinct diamond bronze aperture floating on architectural details.
 */
function MaterialPinMarker({
  pin,
  locale,
  isOpen,
  onToggle,
}: {
  pin: TourMaterialPin;
  locale: "en" | "ar";
  isOpen: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <Html position={pin.position} center zIndexRange={[25, 0]}>
      <div className="relative flex flex-col items-center">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggle(pin.id);
          }}
          aria-label={pin.title[locale]}
          className={`group relative flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-300 cursor-pointer ${
            isOpen
              ? "scale-110 border-travertine bg-bronze text-travertine shadow-[0_0_26px_rgba(201,166,126,0.9)]"
              : "border-bronze-light/85 bg-espresso/80 text-bronze-light backdrop-blur-md hover:scale-115 hover:border-travertine hover:bg-bronze/90 hover:text-travertine"
          }`}
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-bronze-light/30" />
          <span className="relative h-2.5 w-2.5 rotate-45 border border-current bg-current/30" />
        </button>

        {isOpen && (
          <div
            dir={locale === "ar" ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
            className="mt-2.5 w-[min(264px,82vw)] sm:w-72 rounded-2xl border border-bronze/50 bg-espresso/94 p-3.5 sm:p-4 text-start text-travertine shadow-[0_28px_70px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-bronze-light">
                  {pin.category[locale]}
                </p>
                <h4 className="font-editorial mt-0.5 text-lg leading-snug text-travertine">
                  {pin.title[locale]}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => onToggle(pin.id)}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-travertine/15 text-xs text-sand/70 hover:border-bronze-light hover:text-travertine cursor-pointer"
              >
                ×
              </button>
            </div>

            <p className="mt-1.5 text-xs font-medium text-sand">
              {pin.material[locale]}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-travertine/75">
              {pin.detail[locale]}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-travertine/12 pt-2.5">
              <span className="font-mono text-[10px] text-bronze-light">
                {pin.spec[locale]}
              </span>
              <span className="rounded-full bg-bronze/20 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-sand">
                MANARA SPEC
              </span>
            </div>
          </div>
        )}
      </div>
    </Html>
  );
}

/**
 * Interactive Luxury Furniture Piece Tag + Bespoke Specification Card.
 * Visually distinct warm Alabaster & Burnished Bronze furniture badge.
 */
function FurnitureTagMarker({
  item,
  locale,
  isOpen,
  isSelected,
  editMode,
  formatPriceAed,
  onSelect,
}: {
  item: TourFurnitureItem;
  locale: "en" | "ar";
  isOpen: boolean;
  isSelected: boolean;
  editMode: boolean;
  formatPriceAed?: (aed: number) => string;
  onSelect: (id: string) => void;
}) {
  const isArabic = locale === "ar";

  return (
    <Html position={item.position} center zIndexRange={[28, 0]}>
      <div className="relative flex flex-col items-center">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(item.id);
          }}
          aria-label={item.name[locale]}
          className={`group relative flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-medium transition-all duration-300 cursor-pointer ${
            isOpen || (editMode && isSelected)
              ? "scale-105 border-travertine bg-travertine text-espresso shadow-[0_10px_28px_rgba(0,0,0,0.55)]"
              : "border-travertine/75 bg-espresso/82 text-travertine backdrop-blur-md hover:scale-105 hover:border-bronze-light hover:bg-bronze hover:text-travertine"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isOpen || (editMode && isSelected)
                ? "bg-bronze"
                : "bg-bronze-light"
            }`}
          />
          <span className="max-w-[110px] truncate whitespace-nowrap">
            {item.category[locale]}
          </span>
        </button>

        {isOpen && !editMode && (
          <div
            dir={isArabic ? "rtl" : "ltr"}
            onClick={(e) => e.stopPropagation()}
            className="mt-2.5 w-[min(284px,84vw)] sm:w-80 rounded-2xl border border-bronze/55 bg-espresso/95 p-3.5 sm:p-4 text-start text-travertine shadow-[0_28px_80px_rgba(0,0,0,0.72)] backdrop-blur-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-bronze-light">
                  {item.category[locale]} · {item.brand[locale]}
                </p>
                <h4 className="font-editorial mt-0.5 text-xl leading-snug text-travertine">
                  {item.name[locale]}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-travertine/15 text-xs text-sand/70 hover:border-bronze-light hover:text-travertine cursor-pointer"
              >
                ×
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-travertine/80">
              {item.detail[locale]}
            </p>

            {/* Material & Dimensions */}
            <div className="mt-3 space-y-1.5 rounded-xl border border-travertine/10 bg-travertine/[0.04] p-2.5 text-[11px]">
              <div className="flex items-start justify-between gap-3">
                <span className="shrink-0 text-sand/60">
                  {isArabic ? "الخامة:" : "Material:"}
                </span>
                <span className="text-end text-travertine/90">
                  {item.material[locale]}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="shrink-0 text-sand/60">
                  {isArabic ? "الأبعاد:" : "Dimensions:"}
                </span>
                <span className="font-mono text-sand">
                  {item.dimensions[locale]}
                </span>
              </div>
              {item.colors.length > 0 && (
                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <span className="shrink-0 text-sand/60">
                    {isArabic ? "الألوان:" : "Finishes:"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.colors.map((hex, idx) => (
                      <span
                        key={`${hex}-${idx}`}
                        style={{ backgroundColor: hex }}
                        className="h-3.5 w-3.5 rounded-full border border-travertine/40 shadow-sm"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer: Estimated Value + Turnkey Badge */}
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-travertine/12 pt-2.5">
              {item.priceAed ? (
                <div>
                  <span className="block text-[9px] uppercase tracking-[0.16em] text-sand/55">
                    {isArabic ? "القيمة التقديرية" : "Est. Piece Value"}
                  </span>
                  <span className="font-editorial text-base font-semibold text-bronze-light tabular-nums">
                    {formatPriceAed
                      ? formatPriceAed(item.priceAed)
                      : `AED ${item.priceAed.toLocaleString()}`}
                  </span>
                </div>
              ) : (
                <span />
              )}

              {item.includedInSale && (
                <span className="rounded-full border border-bronze/45 bg-bronze/20 px-2.5 py-1 text-[10px] font-medium text-sand">
                  {isArabic ? "متضمن مع العقار ✓" : "Turnkey Included ✓"}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </Html>
  );
}

/**
 * 3D Glowing Burnished Bronze Architectural Laser Beam segment on the floor.
 */
function LaserSegmentMesh({
  start,
  end,
  distanceMeters,
  unit,
  locale,
  isPreview = false,
}: {
  start: [number, number, number];
  end: [number, number, number];
  distanceMeters: number;
  unit: "m" | "ft";
  locale: "en" | "ar";
  isPreview?: boolean;
}) {
  const { midpoint, length, angleY } = useMemo(() => {
    const dx = end[0] - start[0];
    const dz = end[2] - start[2];
    const len = Math.hypot(dx, dz);
    return {
      midpoint: [
        (start[0] + end[0]) / 2,
        DEFAULT_FLOOR_Y + 0.012,
        (start[2] + end[2]) / 2,
      ] as [number, number, number],
      length: Math.max(0.01, len),
      angleY: -Math.atan2(dz, dx),
    };
  }, [start, end]);

  return (
    <group>
      {/* Start Node */}
      <mesh
        position={[start[0], DEFAULT_FLOOR_Y + 0.008, start[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1002}
      >
        <circleGeometry args={[0.036, 28]} />
        <meshBasicMaterial
          color="#FAF8F4"
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
      <mesh
        position={[start[0], DEFAULT_FLOOR_Y + 0.009, start[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1003}
      >
        <ringGeometry args={[0.036, 0.055, 28]} />
        <meshBasicMaterial
          color="#C9A67E"
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* End Node */}
      <mesh
        position={[end[0], DEFAULT_FLOOR_Y + 0.008, end[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1002}
      >
        <circleGeometry args={[0.036, 28]} />
        <meshBasicMaterial
          color={isPreview ? "#C9A67E" : "#FAF8F4"}
          opacity={isPreview ? 0.75 : 1}
          transparent
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* Glowing Laser Ribbon Beam on Floor */}
      <mesh
        position={midpoint}
        rotation={[-Math.PI / 2, 0, angleY]}
        renderOrder={1001}
      >
        <planeGeometry args={[length, isPreview ? 0.014 : 0.018]} />
        <meshBasicMaterial
          color="#C9A67E"
          opacity={isPreview ? 0.72 : 0.96}
          transparent
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* Live Calibrated Distance Badge */}
      <Html
        position={[midpoint[0], DEFAULT_FLOOR_Y + 0.09, midpoint[2]]}
        center
        zIndexRange={[32, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div
          dir={locale === "ar" ? "rtl" : "ltr"}
          className={`whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[11px] font-semibold shadow-[0_12px_28px_rgba(0,0,0,0.5)] backdrop-blur-xl ${
            isPreview
              ? "border-bronze-light/80 bg-espresso/85 text-bronze-light"
              : "border-travertine/80 bg-bronze text-travertine"
          }`}
        >
          {formatMeasurement(distanceMeters, unit, locale)}
        </div>
      </Html>
    </group>
  );
}

/**
 * Live Co-Browsing 3D Advisor Laser Ping Ring (visible to both host & guest).
 */
function AdvisorLaserPingMesh({
  ping,
  locale,
}: {
  ping: AdvisorLaserPing;
  locale: "en" | "ar";
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state) => {
    const t = (state.clock.getElapsedTime() * 1.1) % 1;
    if (ringRef.current && matRef.current) {
      const s = 1 + t * 1.4;
      ringRef.current.scale.set(s, s, 1);
      matRef.current.opacity = (1 - t) * 0.85;
    }
  });

  return (
    <group position={ping.position}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1008}>
        <ringGeometry args={[0.045, 0.068, 36]} />
        <meshBasicMaterial
          ref={matRef}
          color="#C9A67E"
          transparent
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
      <Html position={[0, 0.14, 0]} center zIndexRange={[35, 0]}>
        <div className="whitespace-nowrap rounded-full border border-bronze-light bg-espresso/92 px-3 py-1 text-[10px] font-semibold text-bronze-light shadow-xl backdrop-blur-md">
          ✦ {ping.label || (locale === "ar" ? "إشارة المستشار" : "Advisor Pointer")}
        </div>
      </Html>
    </group>
  );
}

/**
 * Unified Floor Interaction Layer:
 * - Normal mode: flush floor cursor reticle + magnetic click-to-walk
 * - Laser Measure mode: 2-click floor ruler with live beam preview
 * - Edit mode: click-to-place + live 3D drag-to-move hotspots
 * - Live Host Laser Ping mode: click floor to broadcast 3D advisor pointer
 */
function FloorInteractionLayer({
  hotspots,
  editMode,
  placementMode,
  furniturePlacementMode,
  measureMode,
  measureUnit,
  measureAnchor,
  locale,
  pingMode,
  controlsRef,
  onPortalWalk,
  onNearPortalChange,
  onSelectHotspot,
  onMoveHotspot,
  onPlaceHotspotAt,
  onPlaceFurnitureAt,
  onMeasureClick,
  onDropLaserPing,
}: {
  hotspots: TourPortalHotspot[];
  editMode: boolean;
  placementMode: boolean;
  furniturePlacementMode: boolean;
  measureMode: boolean;
  measureUnit: "m" | "ft";
  measureAnchor: [number, number, number] | null;
  locale: "en" | "ar";
  pingMode: boolean;
  controlsRef: MutableRefObject<OrbitControlsImpl | null>;
  onPortalWalk: (hotspot: TourPortalHotspot) => void;
  onNearPortalChange: (portalId: string | null) => void;
  onSelectHotspot?: (hotspotId: string | null) => void;
  onMoveHotspot?: (hotspotId: string, pos: [number, number, number]) => void;
  onPlaceHotspotAt?: (pos: [number, number, number]) => void;
  onPlaceFurnitureAt?: (pos: [number, number, number]) => void;
  onMeasureClick?: (pt: [number, number, number]) => void;
  onDropLaserPing?: (pt: [number, number, number]) => void;
}) {
  const { camera, gl } = useThree();
  const reticleRef = useRef<THREE.Mesh>(null);
  const pointerNdc = useRef(new THREE.Vector2());
  const raycaster = useRef(new THREE.Raycaster());
  const defaultFloorPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 1, 0), -DEFAULT_FLOOR_Y),
    []
  );
  const hitPoint = useRef(new THREE.Vector3());
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const nearPortalRef = useRef<string | null>(null);
  const draggingHotspotRef = useRef<{
    id: string;
    plane: THREE.Plane;
  } | null>(null);
  const [liveMeasureEnd, setLiveMeasureEnd] = useState<
    [number, number, number] | null
  >(null);

  useEffect(() => {
    const dom = gl.domElement;
    const controls = controlsRef.current;

    const castRay = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      pointerNdc.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.current.setFromCamera(pointerNdc.current, camera);
      return raycaster.current.ray;
    };

    const findNearestPortal = (ray: THREE.Ray) => {
      let nearest: TourPortalHotspot | null = null;
      let minRayDist = Infinity;
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);

      for (const spot of hotspots) {
        const pos = new THREE.Vector3(...spot.position);
        const toSpot = pos.clone().sub(camera.position);
        if (toSpot.dot(camDir) < 0.15) continue;

        const d = ray.distanceToPoint(pos);
        const threshold = editMode ? 0.18 : 0.28;
        if (d < threshold && d < minRayDist) {
          minRayDist = d;
          nearest = spot;
        }
      }
      return nearest;
    };

    const clampFloorPoint = (pt: THREE.Vector3): [number, number, number] => {
      const r = Math.hypot(pt.x, pt.z);
      const maxR = 4.2;
      const minR = 0.35;
      let x = pt.x;
      let z = pt.z;
      if (r > maxR) {
        x = (x / r) * maxR;
        z = (z / r) * maxR;
      } else if (r < minR && r > 0.001) {
        x = (x / r) * minR;
        z = (z / r) * minR;
      }
      return [
        Number(x.toFixed(3)),
        Number(pt.y.toFixed(3)),
        Number(z.toFixed(3)),
      ];
    };

    const handlePointerMove = (e: PointerEvent) => {
      const ray = castRay(e.clientX, e.clientY);

      if (editMode && draggingHotspotRef.current) {
        const drag = draggingHotspotRef.current;
        const hit = ray.intersectPlane(drag.plane, hitPoint.current);
        if (hit) {
          const clamped = clampFloorPoint(hitPoint.current);
          onMoveHotspot?.(drag.id, clamped);
          if (reticleRef.current) {
            reticleRef.current.visible = true;
            reticleRef.current.position.set(
              clamped[0],
              clamped[1] + 0.002,
              clamped[2]
            );
          }
        }
        dom.style.cursor = "grabbing";
        return;
      }

      const disableSnap =
        placementMode || furniturePlacementMode || measureMode || pingMode;
      const nearest = disableSnap ? null : findNearestPortal(ray);

      if (nearPortalRef.current !== (nearest?.id ?? null)) {
        nearPortalRef.current = nearest?.id ?? null;
        onNearPortalChange(nearPortalRef.current);
      }

      if (furniturePlacementMode) {
        if (reticleRef.current) reticleRef.current.visible = false;
        dom.style.cursor = "crosshair";
        return;
      }

      if (nearest && reticleRef.current) {
        reticleRef.current.visible = true;
        reticleRef.current.position.set(
          nearest.position[0],
          nearest.position[1] + 0.002,
          nearest.position[2]
        );
        dom.style.cursor = editMode ? "move" : "pointer";
        return;
      }

      const intersects = ray.intersectPlane(defaultFloorPlane, hitPoint.current);
      const dist = Math.hypot(hitPoint.current.x, hitPoint.current.z);
      if (intersects && dist >= 0.35 && dist <= 4.3) {
        const clamped = clampFloorPoint(hitPoint.current);
        if (reticleRef.current) {
          reticleRef.current.visible = true;
          reticleRef.current.position.set(
            clamped[0],
            DEFAULT_FLOOR_Y + 0.002,
            clamped[2]
          );
        }
        if (measureMode && measureAnchor) {
          setLiveMeasureEnd(clamped);
        }
        dom.style.cursor =
          placementMode || measureMode || pingMode ? "crosshair" : "grab";
      } else {
        if (reticleRef.current) reticleRef.current.visible = false;
        dom.style.cursor =
          placementMode || measureMode || pingMode ? "crosshair" : "grab";
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerDownPos.current = { x: e.clientX, y: e.clientY };

      if (editMode && !placementMode && !furniturePlacementMode && !measureMode && !pingMode) {
        const ray = castRay(e.clientX, e.clientY);
        const nearest = findNearestPortal(ray);
        if (nearest) {
          draggingHotspotRef.current = {
            id: nearest.id,
            plane: new THREE.Plane(
              new THREE.Vector3(0, 1, 0),
              -nearest.position[1]
            ),
          };
          onSelectHotspot?.(nearest.id);
          if (controls) controls.enabled = false;
          dom.style.cursor = "grabbing";
        }
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (draggingHotspotRef.current) {
        draggingHotspotRef.current = null;
        if (controls) controls.enabled = true;
        dom.style.cursor = "grab";
        pointerDownPos.current = null;
        return;
      }

      if (!pointerDownPos.current) return;
      const dx = e.clientX - pointerDownPos.current.x;
      const dy = e.clientY - pointerDownPos.current.y;
      pointerDownPos.current = null;
      if (Math.hypot(dx, dy) > 6) return;

      const ray = castRay(e.clientX, e.clientY);

      if (measureMode) {
        const hit = ray.intersectPlane(defaultFloorPlane, hitPoint.current);
        if (hit) {
          const clamped = clampFloorPoint(hitPoint.current);
          onMeasureClick?.(clamped);
          setLiveMeasureEnd(null);
        }
        return;
      }

      if (pingMode) {
        const hit = ray.intersectPlane(defaultFloorPlane, hitPoint.current);
        if (hit) {
          onDropLaserPing?.(clampFloorPoint(hitPoint.current));
        }
        return;
      }

      if (editMode && furniturePlacementMode) {
        // Project directly onto an interior sphere (radius 0.85) so clicking a sofa/lamp places the tag on it!
        const pt = ray.origin.clone().add(ray.direction.clone().multiplyScalar(0.85));
        onPlaceFurnitureAt?.([
          Number(pt.x.toFixed(3)),
          Number(pt.y.toFixed(3)),
          Number(pt.z.toFixed(3)),
        ]);
        return;
      }

      if (editMode && placementMode) {
        const hit = ray.intersectPlane(defaultFloorPlane, hitPoint.current);
        if (hit) {
          onPlaceHotspotAt?.(clampFloorPoint(hitPoint.current));
        }
        return;
      }

      const nearest = findNearestPortal(ray);
      if (nearest) {
        if (editMode) {
          onSelectHotspot?.(nearest.id);
        } else {
          onPortalWalk(nearest);
        }
      }
    };

    const handlePointerLeave = () => {
      if (draggingHotspotRef.current) {
        draggingHotspotRef.current = null;
        if (controls) controls.enabled = true;
      }
      if (reticleRef.current) reticleRef.current.visible = false;
      nearPortalRef.current = null;
      onNearPortalChange(null);
      setLiveMeasureEnd(null);
      dom.style.cursor = "auto";
    };

    dom.addEventListener("pointermove", handlePointerMove);
    dom.addEventListener("pointerdown", handlePointerDown);
    dom.addEventListener("pointerup", handlePointerUp);
    dom.addEventListener("pointerleave", handlePointerLeave);
    return () => {
      if (controls) controls.enabled = true;
      dom.removeEventListener("pointermove", handlePointerMove);
      dom.removeEventListener("pointerdown", handlePointerDown);
      dom.removeEventListener("pointerup", handlePointerUp);
      dom.removeEventListener("pointerleave", handlePointerLeave);
      dom.style.cursor = "auto";
    };
  }, [
    camera,
    gl,
    hotspots,
    editMode,
    placementMode,
    furniturePlacementMode,
    measureMode,
    measureAnchor,
    pingMode,
    controlsRef,
    defaultFloorPlane,
    onPortalWalk,
    onNearPortalChange,
    onSelectHotspot,
    onMoveHotspot,
    onPlaceHotspotAt,
    onPlaceFurnitureAt,
    onMeasureClick,
    onDropLaserPing,
  ]);

  const liveDistanceMeters = useMemo(() => {
    if (!measureAnchor || !liveMeasureEnd) return 0;
    const dx = liveMeasureEnd[0] - measureAnchor[0];
    const dz = liveMeasureEnd[2] - measureAnchor[2];
    return Math.hypot(dx, dz) * METERS_PER_WORLD_UNIT;
  }, [measureAnchor, liveMeasureEnd]);

  return (
    <group>
      <mesh
        ref={reticleRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={993}
      >
        <ringGeometry args={[0.056, 0.072, 40]} />
        <meshBasicMaterial
          color={placementMode || measureMode || pingMode ? "#C9A67E" : "#FAF8F4"}
          opacity={placementMode || measureMode || pingMode ? 0.92 : 0.48}
          transparent
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {measureMode && measureAnchor && liveMeasureEnd && (
        <LaserSegmentMesh
          start={measureAnchor}
          end={liveMeasureEnd}
          distanceMeters={liveDistanceMeters}
          unit={measureUnit}
          locale={locale}
          isPreview
        />
      )}
    </group>
  );
}

/**
 * Dual-Cube 3D Directional Glide Transition + Camera-Driven Frustum Tile Streamer
 * + Live Dubai Atmosphere Lighting Grading.
 */
function CubemapRoomScene({
  room,
  effectiveTilePath,
  locale,
  atmosphereValue,
  editMode,
  isGliding,
  selectedHotspotId,
  selectedFurnitureId,
  hoveredPortalId,
  showMaterialPins,
  activeMaterialPinId,
  onToggleMaterialPin,
  showFurnitureTags,
  activeFurnitureId,
  onSelectFurniture,
  formatPriceAed,
  measurements,
  measureUnit,
  advisorPing,
  activeGlideRef,
  onHoverPortal,
  onClickPortal,
  onDoubleClickPortal,
  onStreamStats,
}: {
  room: TourRoomNode;
  effectiveTilePath: string;
  locale: "en" | "ar";
  atmosphereValue: number;
  editMode: boolean;
  isGliding: boolean;
  selectedHotspotId: string | null;
  selectedFurnitureId: string | null;
  hoveredPortalId: string | null;
  showMaterialPins: boolean;
  activeMaterialPinId: string | null;
  onToggleMaterialPin: (id: string) => void;
  showFurnitureTags: boolean;
  activeFurnitureId: string | null;
  onSelectFurniture: (id: string) => void;
  formatPriceAed?: (aed: number) => string;
  measurements: LaserMeasurement[];
  measureUnit: "m" | "ft";
  advisorPing: AdvisorLaserPing | null;
  activeGlideRef: MutableRefObject<ActiveGlideTransition | null>;
  onHoverPortal: (id: string | null) => void;
  onClickPortal: (hotspot: TourPortalHotspot) => void;
  onDoubleClickPortal: (hotspot: TourPortalHotspot) => void;
  onStreamStats: (stats: TileStreamStats) => void;
}) {
  const outgoingWrapperRef = useRef<THREE.Group>(null);
  const incomingWrapperRef = useRef<THREE.Group>(null);
  const previewGroupRef = useRef<THREE.Group>(null);
  const tilesGroupRef = useRef<THREE.Group>(null);
  const incomingBuiltKeyRef = useRef<string | null>(null);

  const faceLevelGroupsRef = useRef<Map<string, THREE.Group>>(new Map());
  const loadedTileKeysRef = useRef<Set<string>>(new Set());
  const loadingTileKeysRef = useRef<Set<string>>(new Set());
  const failedTileKeysRef = useRef<Set<string>>(new Set());
  const activeDownloadsRef = useRef(0);
  const maxLoadedLevelRef = useRef(0);
  const roomVersionRef = useRef(0);
  const lastEvalTimeRef = useRef(0);
  const lastCamDirRef = useRef(new THREE.Vector3(99, 99, 99));
  const lastCamFovRef = useRef(-1);
  const previewReadyVersionRef = useRef(0);

  const tintColorRef = useRef(new THREE.Color("#FFFFFF"));
  const textureLoader = useMemo(() => new THREE.TextureLoader(), []);
  const frustumRef = useRef(new THREE.Frustum());
  const projScreenMatrixRef = useRef(new THREE.Matrix4());
  const tempLookDirRef = useRef(new THREE.Vector3());
  const tempSphereRef = useRef(new THREE.Sphere());

  const roomTileKey = effectiveTilePath;
  const effectiveRoom = useMemo(
    () => ({ ...room, tilePath: effectiveTilePath }),
    [room, effectiveTilePath]
  );

  const faceMatricesByLevel = useMemo(() => {
    const map = new Map<string, THREE.Matrix4>();
    for (let lvl = 1; lvl <= 4; lvl++) {
      const radialScale = 1 - 0.0022 * lvl;
      for (const faceKey of FACE_KEYS) {
        map.set(`${lvl}:${faceKey}`, buildFaceWorldMatrix(faceKey, radialScale));
      }
    }
    return map;
  }, []);

  const reportStats = useCallback(
    (targetLod: number) => {
      onStreamStats({
        maxLoadedLevel: maxLoadedLevelRef.current,
        targetLod,
        loadedTiles: loadedTileKeysRef.current.size,
        activeDownloads: activeDownloadsRef.current,
      });
    },
    [onStreamStats]
  );

  // Sync live Dubai Atmosphere tint across all cube & tile materials smoothly
  useEffect(() => {
    computeAtmosphereTint(atmosphereValue, tintColorRef.current);
    if (previewGroupRef.current) {
      applyTintToGroup(previewGroupRef.current, tintColorRef.current);
    }
    if (tilesGroupRef.current) {
      applyTintToGroup(tilesGroupRef.current, tintColorRef.current);
    }
    if (incomingWrapperRef.current) {
      applyTintToGroup(incomingWrapperRef.current, tintColorRef.current);
    }
  }, [atmosphereValue]);

  // Step 1: Instant 6-face preview cube build when active room changes
  useEffect(() => {
    const previewRoot = previewGroupRef.current;
    const tilesRoot = tilesGroupRef.current;
    if (!previewRoot || !tilesRoot) return;

    disposeGroupResources(previewRoot);
    previewRoot.clear();
    disposeGroupResources(tilesRoot);
    tilesRoot.clear();

    // Reset outgoing wrapper position cleanly to origin
    if (outgoingWrapperRef.current) {
      outgoingWrapperRef.current.position.set(0, 0, 0);
    }

    faceLevelGroupsRef.current.clear();
    loadedTileKeysRef.current.clear();
    loadingTileKeysRef.current.clear();
    failedTileKeysRef.current.clear();
    activeDownloadsRef.current = 0;
    maxLoadedLevelRef.current = 0;
    lastCamDirRef.current.set(99, 99, 99);
    lastCamFovRef.current = -1;

    const myVersion = ++roomVersionRef.current;
    previewRoot.rotation.x = Math.PI;
    tilesRoot.rotation.x = Math.PI;

    for (let lvl = 1; lvl <= room.maxLevel; lvl++) {
      const radialScale = 1 - 0.0022 * lvl;
      for (const faceKey of FACE_KEYS) {
        const { position, rotation } = FACE_TRANSFORMS[faceKey];
        const fg = new THREE.Group();
        fg.position.set(
          position[0] * radialScale,
          position[1] * radialScale,
          position[2] * radialScale
        );
        fg.rotation.set(...rotation);
        fg.scale.set(radialScale, radialScale, 1);
        tilesRoot.add(fg);
        faceLevelGroupsRef.current.set(`${lvl}:${faceKey}`, fg);
      }
    }

    reportStats(2);

    let cancelled = false;
    const previewImg = new Image();
    previewImg.crossOrigin = "anonymous";
    previewImg.src = getRoomPreviewUrl(effectiveRoom);

    const mountPreviewFaces = () => {
      if (cancelled || roomVersionRef.current !== myVersion || !previewGroupRef.current) {
        return;
      }
      buildPreviewCubeFaces(
        previewGroupRef.current,
        previewImg,
        tintColorRef.current,
        1,
        1,
        1
      );
      previewReadyVersionRef.current = myVersion;
      lastCamDirRef.current.set(99, 99, 99);

      // Clean up incoming glide overlay 1 frame AFTER new base preview is mounted (zero flash!)
      if (incomingWrapperRef.current && incomingBuiltKeyRef.current) {
        disposeGroupResources(incomingWrapperRef.current);
        incomingWrapperRef.current.clear();
        incomingWrapperRef.current.position.set(0, 0, 0);
        incomingBuiltKeyRef.current = null;
      }
    };

    if (previewImg.complete && previewImg.naturalWidth > 0) {
      mountPreviewFaces();
    } else {
      previewImg.onload = mountPreviewFaces;
    }

    return () => {
      cancelled = true;
      disposeGroupResources(previewRoot);
      previewRoot.clear();
      disposeGroupResources(tilesRoot);
      tilesRoot.clear();
    };
  }, [roomTileKey, effectiveRoom, room.maxLevel, reportStats]);

  // Step 2: Frame loop drives BOTH (A) Dual-Cube 3D Glide/In-Place Morph AND (B) Frustum Tile Streaming
  useFrame((state) => {
    const cam = state.camera as THREE.PerspectiveCamera;

    // (A) Drive Matterport-Class Dual-Cube 3D Directional Glide OR In-Place Furniture Style Crossfade
    const glide = activeGlideRef.current;
    if (glide && incomingWrapperRef.current && outgoingWrapperRef.current) {
      const targetKey = glide.targetTilePath;
      if (incomingBuiltKeyRef.current !== targetKey) {
        disposeGroupResources(incomingWrapperRef.current);
        incomingWrapperRef.current.clear();
        buildPreviewCubeFaces(
          incomingWrapperRef.current,
          glide.image,
          tintColorRef.current,
          0.001,
          500,
          0.96
        );
        incomingBuiltKeyRef.current = targetKey;
      }

      const p = THREE.MathUtils.clamp(glide.progress, 0, 1);

      if (glide.inPlace) {
        // Pure in-place optical morph for Furniture/Color Design Switching (zero spatial shift!)
        outgoingWrapperRef.current.position.set(0, 0, 0);
        incomingWrapperRef.current.position.set(0, 0, 0);
      } else {
        // Physical 3D forward glide between rooms
        outgoingWrapperRef.current.position.set(
          -glide.walkDir.x * 0.42 * p,
          0,
          -glide.walkDir.z * 0.42 * p
        );
        incomingWrapperRef.current.position.set(
          glide.walkDir.x * 0.34 * (1 - p),
          0,
          glide.walkDir.z * 0.34 * (1 - p)
        );
      }

      const alpha = THREE.MathUtils.smoothstep(p, 0.1, 0.92);
      incomingWrapperRef.current.traverse((child) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial | undefined;
        if (mat) {
          mat.transparent = true;
          mat.opacity = alpha;
        }
      });

      if ("fov" in cam && !glide.inPlace) {
        cam.fov = glide.baseFov - Math.sin(p * Math.PI) * 6.5;
        cam.updateProjectionMatrix();
      }
      return;
    }

    // (B) Camera-Driven Frustum + Zoom LOD Dynamic Tile Streamer
    const myVersion = roomVersionRef.current;
    if (previewReadyVersionRef.current !== myVersion) return;

    const now = state.clock.getElapsedTime();
    if (now - lastEvalTimeRef.current < 0.14) return;

    cam.getWorldDirection(tempLookDirRef.current);

    const movedEnough =
      tempLookDirRef.current.distanceTo(lastCamDirRef.current) > 0.025 ||
      Math.abs(cam.fov - lastCamFovRef.current) > 1.2;

    if (!movedEnough && activeDownloadsRef.current >= MAX_CONCURRENT_TILES) {
      return;
    }

    lastEvalTimeRef.current = now;
    lastCamDirRef.current.copy(tempLookDirRef.current);
    lastCamFovRef.current = cam.fov;

    const desiredLod = cam.fov < 56 ? 4 : cam.fov < 76 ? 3 : 2;
    const targetLod = Math.min(desiredLod, room.maxLevel);

    if (activeDownloadsRef.current >= MAX_CONCURRENT_TILES) return;

    cam.updateMatrixWorld();
    projScreenMatrixRef.current.multiplyMatrices(
      cam.projectionMatrix,
      cam.matrixWorldInverse
    );
    frustumRef.current.setFromProjectionMatrix(projScreenMatrixRef.current);

    const candidates: TileTask[] = [];

    for (let level = 1; level <= targetLod; level++) {
      const divisions = LEVEL_DIVISIONS[level] ?? 1;
      const step = 2 / divisions;
      const tileRadius = step * 0.78;

      for (const faceKey of FACE_KEYS) {
        const faceWorldMatrix = faceMatricesByLevel.get(`${level}:${faceKey}`);
        if (!faceWorldMatrix) continue;

        for (let y = 0; y < divisions; y++) {
          for (let x = 0; x < divisions; x++) {
            const tileY = divisions - y - 1;
            const key = `${level}:${faceKey}:${tileY}:${x}`;
            if (
              loadedTileKeysRef.current.has(key) ||
              loadingTileKeysRef.current.has(key) ||
              failedTileKeysRef.current.has(key)
            ) {
              continue;
            }

            const localCenter = new THREE.Vector3(
              (x + 0.5 - divisions / 2) * step,
              -(y + 0.5 - divisions / 2) * step,
              0
            );
            const worldCenter = localCenter.applyMatrix4(faceWorldMatrix);
            tempSphereRef.current.set(worldCenter, tileRadius);

            if (!frustumRef.current.intersectsSphere(tempSphereRef.current)) {
              continue;
            }

            const centerDot = worldCenter
              .clone()
              .normalize()
              .dot(tempLookDirRef.current);
            const priority = level * 10 - centerDot * 3;

            candidates.push({
              key,
              level,
              faceKey,
              x,
              y,
              tileY,
              divisions,
              worldCenter,
              radius: tileRadius,
              priority,
            });
          }
        }
      }
    }

    if (candidates.length === 0) return;

    candidates.sort((a, b) => a.priority - b.priority);
    const availableSlots = MAX_CONCURRENT_TILES - activeDownloadsRef.current;
    const toDispatch = candidates.slice(0, availableSlots);

    for (const task of toDispatch) {
      loadingTileKeysRef.current.add(task.key);
      activeDownloadsRef.current++;

      const url = getRoomTileUrl(
        effectiveRoom,
        task.level,
        task.faceKey,
        task.tileY,
        task.x
      );

      textureLoader.load(
        url,
        (texture) => {
          loadingTileKeysRef.current.delete(task.key);
          activeDownloadsRef.current = Math.max(
            0,
            activeDownloadsRef.current - 1
          );

          if (roomVersionRef.current !== myVersion) {
            texture.dispose();
            return;
          }

          const fg = faceLevelGroupsRef.current.get(
            `${task.level}:${task.faceKey}`
          );
          if (!fg) {
            texture.dispose();
            return;
          }

          texture.flipY = false;
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          texture.magFilter = THREE.LinearFilter;

          const step = 2 / task.divisions;
          const geometry = new THREE.PlaneGeometry(1, 1);
          const material = new THREE.MeshBasicMaterial({
            map: texture,
            color: tintColorRef.current.clone(),
            side: THREE.BackSide,
            depthWrite: false,
          });
          const mesh = new THREE.Mesh(geometry, material);
          mesh.scale.set(step * 1.003, step * 1.003, 1);
          mesh.position.set(
            (task.x + 0.5 - task.divisions / 2) * step,
            -(task.y + 0.5 - task.divisions / 2) * step,
            0
          );
          mesh.renderOrder = task.level * 10;
          fg.add(mesh);

          loadedTileKeysRef.current.add(task.key);
          if (task.level > maxLoadedLevelRef.current) {
            maxLoadedLevelRef.current = task.level;
          }
          reportStats(targetLod);
        },
        undefined,
        () => {
          loadingTileKeysRef.current.delete(task.key);
          failedTileKeysRef.current.add(task.key);
          activeDownloadsRef.current = Math.max(
            0,
            activeDownloadsRef.current - 1
          );
          reportStats(targetLod);
        }
      );
    }

    reportStats(targetLod);
  });

  return (
    <group>
      {/* Outgoing / Active Room Wrapper */}
      <group ref={outgoingWrapperRef}>
        <group ref={previewGroupRef} />
        <group ref={tilesGroupRef} />
        <NadirMedallion />
      </group>

      {/* Incoming Crossfade Glide Cube Wrapper */}
      <group ref={incomingWrapperRef} />

      {/* Floor Walk Portals */}
      {room.hotspots.map((hotspot) => (
        <FloorPortalRing
          key={hotspot.id}
          hotspot={hotspot}
          locale={locale}
          isHovered={hoveredPortalId === hotspot.id}
          isSelected={selectedHotspotId === hotspot.id}
          editMode={editMode}
          hidden={isGliding}
          onHover={onHoverPortal}
          onClickPortal={onClickPortal}
          onDoubleClickPortal={onDoubleClickPortal}
        />
      ))}

      {/* Interactive Furniture Piece Specification Tags */}
      {(showFurnitureTags || editMode) &&
        !isGliding &&
        room.furnitureItems?.map((item) => (
          <FurnitureTagMarker
            key={item.id}
            item={item}
            locale={locale}
            isOpen={activeFurnitureId === item.id}
            isSelected={selectedFurnitureId === item.id}
            editMode={editMode}
            formatPriceAed={formatPriceAed}
            onSelect={onSelectFurniture}
          />
        ))}

      {/* Architectural Material & Craftsmanship Loupe Pins */}
      {showMaterialPins &&
        !isGliding &&
        !editMode &&
        room.materialPins?.map((pin) => (
          <MaterialPinMarker
            key={pin.id}
            pin={pin}
            locale={locale}
            isOpen={activeMaterialPinId === pin.id}
            onToggle={onToggleMaterialPin}
          />
        ))}

      {/* Locked 3D Architectural Laser Ruler Measurements */}
      {!isGliding &&
        measurements.map((m) => (
          <LaserSegmentMesh
            key={m.id}
            start={m.start}
            end={m.end}
            distanceMeters={m.distanceMeters}
            unit={measureUnit}
            locale={locale}
          />
        ))}

      {/* Live Co-Browsing 3D Advisor Laser Ping */}
      {advisorPing && !isGliding && (
        <AdvisorLaserPingMesh ping={advisorPing} locale={locale} />
      )}
    </group>
  );
}

/**
 * Controls FOV smoothing, Director's Cut smooth documentary panning,
 * and Live Co-Browsing Guest camera slerp synchronization.
 */
function CameraRigController({
  targetFovRef,
  activeGlideRef,
  controlsRef,
  initialYawDeg,
  directorMode,
  remoteGuestPose,
  onFirstInteract,
  onUserInterruptDirector,
}: {
  targetFovRef: MutableRefObject<number>;
  activeGlideRef: MutableRefObject<ActiveGlideTransition | null>;
  controlsRef: MutableRefObject<OrbitControlsImpl | null>;
  initialYawDeg?: number;
  directorMode: boolean;
  remoteGuestPose: CameraPose | null;
  onFirstInteract?: () => void;
  onUserInterruptDirector?: () => void;
}) {
  const { camera } = useThree();
  const appliedInitialYawRef = useRef(false);
  const interactedRef = useRef(false);
  const targetVecRef = useRef(new THREE.Vector3());

  useEffect(() => {
    if (appliedInitialYawRef.current || initialYawDeg === undefined) return;
    appliedInitialYawRef.current = true;
    const rad = THREE.MathUtils.degToRad(initialYawDeg);
    camera.position.set(-Math.sin(rad) * 0.01, 0, Math.cos(rad) * 0.01);
    controlsRef.current?.update();
  }, [camera, controlsRef, initialYawDeg]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const handleStart = () => {
      if (!interactedRef.current) {
        interactedRef.current = true;
        onFirstInteract?.();
      }
      if (directorMode) {
        onUserInterruptDirector?.();
      }
    };
    controls.addEventListener("start", handleStart);
    return () => {
      controls.removeEventListener("start", handleStart);
    };
  }, [controlsRef, directorMode, onFirstInteract, onUserInterruptDirector]);

  useFrame((state, delta) => {
    if (activeGlideRef.current) return;

    const cam = state.camera as THREE.PerspectiveCamera;

    // Live Co-Browsing Guest Mode: smoothly slerp camera pose to match Advisor!
    if (remoteGuestPose) {
      const yawRad = THREE.MathUtils.degToRad(remoteGuestPose.yawDeg);
      const pitchRad = THREE.MathUtils.degToRad(
        THREE.MathUtils.clamp(remoteGuestPose.pitchDeg, -58, 58)
      );
      const cosP = Math.cos(pitchRad);
      // Camera sits at -lookDir * 0.01 around OrbitControls target (0,0,0)
      targetVecRef.current.set(
        -Math.sin(yawRad) * cosP * 0.01,
        -Math.sin(pitchRad) * 0.01,
        Math.cos(yawRad) * cosP * 0.01
      );
      cam.position.lerp(targetVecRef.current, Math.min(1, delta * 5.5));
      cam.position.setLength(0.01);
      controlsRef.current?.update();

      if ("fov" in cam && Math.abs(cam.fov - remoteGuestPose.fov) > 0.08) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, remoteGuestPose.fov, 0.12);
        cam.updateProjectionMatrix();
      }
      return;
    }

    // Director's Cut Documentary Camera Glide (graceful continuous sweep + soft FOV breath)
    if (directorMode) {
      const t = state.clock.getElapsedTime();
      const angle = delta * 0.24;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const nx = cam.position.x * cosA - cam.position.z * sinA;
      const nz = cam.position.x * sinA + cam.position.z * cosA;
      const ny = Math.sin(t * 0.45) * 0.0014;
      cam.position.set(nx, ny, nz).setLength(0.01);
      controlsRef.current?.update();

      const desiredFov = 70 + Math.sin(t * 0.35) * 3.5;
      if ("fov" in cam) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, desiredFov, 0.06);
        cam.updateProjectionMatrix();
      }
      return;
    }

    // Normal smooth FOV lerp
    if ("fov" in cam && Math.abs(cam.fov - targetFovRef.current) > 0.04) {
      cam.fov = THREE.MathUtils.lerp(cam.fov, targetFovRef.current, 0.14);
      cam.updateProjectionMatrix();
    }
  });

  return null;
}

export type ManaraSpatialEngineHandle = {
  switchRoom: (
    targetRoomId: string,
    walkDirection?: [number, number, number]
  ) => Promise<void>;
  /** In-place crossfade morph to a different furniture/color tiles folder for the same room */
  morphToTilePath: (nextTilePath: string, onCommit: () => void) => Promise<void>;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  getCameraYawDeg: () => number;
  getCameraPose: () => CameraPose;
  getCenterFloorPoint: () => [number, number, number];
};

type ManaraSpatialEngineProps = {
  rooms: TourRoomNode[];
  activeRoomId: string;
  /** Optional active furniture/color style tilePath override for the current room */
  activeTilePathOverride?: string | null;
  onActiveRoomChange: (roomId: string) => void;
  locale: "en" | "ar";
  autoOrbit?: boolean;
  directorMode?: boolean;
  onUserInterruptDirector?: () => void;
  /** 0 = Morning, 50 = Golden Hour, 100 = Twilight */
  atmosphereValue?: number;
  showMaterialPins?: boolean;
  showFurnitureTags?: boolean;
  formatPriceAed?: (aed: number) => string;
  /** 3D Floor Laser Ruler */
  measureMode?: boolean;
  measureUnit?: "m" | "ft";
  measureAnchor?: [number, number, number] | null;
  measurements?: LaserMeasurement[];
  onMeasureClick?: (pt: [number, number, number]) => void;
  /** Live Co-Browsing Viewing Room */
  remoteGuestPose?: CameraPose | null;
  advisorPing?: AdvisorLaserPing | null;
  pingMode?: boolean;
  onDropLaserPing?: (pt: [number, number, number]) => void;
  initialYawDeg?: number;
  engineRef?: MutableRefObject<ManaraSpatialEngineHandle | null>;
  onStreamStats?: (stats: TileStreamStats) => void;
  onTransitionStateChange?: (isTransitioning: boolean) => void;
  onFirstInteract?: () => void;
  /** Dedicated Editor Studio props */
  editMode?: boolean;
  placementMode?: boolean;
  furniturePlacementMode?: boolean;
  selectedHotspotId?: string | null;
  selectedFurnitureId?: string | null;
  onSelectHotspot?: (hotspotId: string | null) => void;
  onSelectFurniture?: (furnitureId: string | null) => void;
  onMoveHotspot?: (hotspotId: string, pos: [number, number, number]) => void;
  onPlaceHotspotAt?: (pos: [number, number, number]) => void;
  onPlaceFurnitureAt?: (pos: [number, number, number]) => void;
  onHotspotNavigate?: (hotspot: TourPortalHotspot) => void;
  className?: string;
};

export default function ManaraSpatialEngine({
  rooms,
  activeRoomId,
  activeTilePathOverride = null,
  onActiveRoomChange,
  locale,
  autoOrbit = false,
  directorMode = false,
  onUserInterruptDirector,
  atmosphereValue = 0,
  showMaterialPins = false,
  showFurnitureTags = true,
  formatPriceAed,
  measureMode = false,
  measureUnit = "m",
  measureAnchor = null,
  measurements = [],
  onMeasureClick,
  remoteGuestPose = null,
  advisorPing = null,
  pingMode = false,
  onDropLaserPing,
  initialYawDeg,
  engineRef,
  onStreamStats,
  onTransitionStateChange,
  onFirstInteract,
  editMode = false,
  placementMode = false,
  furniturePlacementMode = false,
  selectedHotspotId = null,
  selectedFurnitureId = null,
  onSelectHotspot,
  onSelectFurniture,
  onMoveHotspot,
  onPlaceHotspotAt,
  onPlaceFurnitureAt,
  onHotspotNavigate,
  className = "h-full w-full",
}: ManaraSpatialEngineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const targetFovRef = useRef(74);
  const activeGlideRef = useRef<ActiveGlideTransition | null>(null);
  const isTransitioningRef = useRef(false);
  const [isGliding, setIsGliding] = useState(false);
  const [hoveredPortalId, setHoveredPortalId] = useState<string | null>(null);
  const [activeMaterialPinId, setActiveMaterialPinId] = useState<string | null>(
    null
  );
  const [activeFurnitureId, setActiveFurnitureId] = useState<string | null>(
    null
  );

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) ?? rooms[0],
    [rooms, activeRoomId]
  );

  const effectiveTilePath = useMemo(() => {
    if (activeTilePathOverride && activeTilePathOverride.trim().length > 0) {
      return activeTilePathOverride.replace(/^\/+|\/+$/g, "");
    }
    return activeRoom ? resolveRoomTilePath(activeRoom) : "";
  }, [activeRoom, activeTilePathOverride]);

  // In-place smooth optical crossfade morph for Furniture/Color Design Switcher
  const morphToTilePath = useCallback(
    async (nextTilePath: string, onCommit: () => void) => {
      const clean = nextTilePath.replace(/^\/+|\/+$/g, "");
      if (isTransitioningRef.current || clean === effectiveTilePath) return;

      isTransitioningRef.current = true;
      setIsGliding(true);
      onTransitionStateChange?.(true);
      setActiveFurnitureId(null);
      setActiveMaterialPinId(null);

      const previewUrl = `${getTilesBaseUrl()}/${clean}/preview.jpg`;
      const previewImg = await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = previewUrl;
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        setTimeout(() => resolve(img.complete ? img : null), 1200);
      });

      if (!previewImg) {
        onCommit();
        isTransitioningRef.current = false;
        setIsGliding(false);
        onTransitionStateChange?.(false);
        return;
      }

      const camera = controlsRef.current?.object as
        | THREE.PerspectiveCamera
        | undefined;
      const baseFov = camera && "fov" in camera ? camera.fov : targetFovRef.current;

      const morphState: ActiveGlideTransition = {
        targetTilePath: clean,
        walkDir: new THREE.Vector3(0, 0, -1),
        inPlace: true,
        image: previewImg,
        progress: 0,
        baseFov,
      };
      activeGlideRef.current = morphState;

      await new Promise<void>((resolve) => {
        gsap.to(morphState, {
          progress: 1,
          duration: 0.72,
          ease: "power2.inOut",
          onComplete: resolve,
        });
      });

      onCommit();

      requestAnimationFrame(() => {
        activeGlideRef.current = null;
        isTransitioningRef.current = false;
        setIsGliding(false);
        onTransitionStateChange?.(false);
      });
    },
    [effectiveTilePath, onTransitionStateChange]
  );

  // Matterport-class Dual-Cube 3D Directional Glide + Crossfade Transition
  const performRoomSwitch = useCallback(
    async (
      targetRoomId: string,
      walkDirection?: [number, number, number]
    ) => {
      if (isTransitioningRef.current || targetRoomId === activeRoom?.id) return;
      const nextRoom = rooms.find((r) => r.id === targetRoomId);
      if (!nextRoom) return;

      isTransitioningRef.current = true;
      setIsGliding(true);
      onTransitionStateChange?.(true);
      setHoveredPortalId(null);
      setActiveMaterialPinId(null);
      setActiveFurnitureId(null);

      // 1. Preload incoming room preview strip BEFORE starting the glide (zero flicker!)
      const previewImg = await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = getRoomPreviewUrl(nextRoom);
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        setTimeout(() => resolve(img.complete ? img : null), 1200);
      });

      if (!previewImg) {
        onActiveRoomChange(nextRoom.id);
        isTransitioningRef.current = false;
        setIsGliding(false);
        onTransitionStateChange?.(false);
        return;
      }

      // 2. Compute horizontal 3D walk direction vector
      const walkDir = new THREE.Vector3(0, 0, -1);
      if (walkDirection) {
        walkDir.set(walkDirection[0], 0, walkDirection[2]);
      } else if (controlsRef.current?.object) {
        const camDir = new THREE.Vector3();
        controlsRef.current.object.getWorldDirection(camDir);
        walkDir.set(camDir.x, 0, camDir.z);
      }
      if (walkDir.lengthSq() < 0.0001) {
        walkDir.set(0, 0, -1);
      } else {
        walkDir.normalize();
      }

      const camera = controlsRef.current?.object as
        | THREE.PerspectiveCamera
        | undefined;
      const baseFov = camera && "fov" in camera ? camera.fov : targetFovRef.current;

      // 3. Run silky 0.86s WebGL dual-cube 3D glide + crossfade
      const glideState: ActiveGlideTransition = {
        targetTilePath: resolveRoomTilePath(nextRoom),
        walkDir,
        inPlace: false,
        image: previewImg,
        progress: 0,
        baseFov,
      };
      activeGlideRef.current = glideState;

      await new Promise<void>((resolve) => {
        gsap.to(glideState, {
          progress: 1,
          duration: 0.86,
          ease: "power2.inOut",
          onComplete: resolve,
        });
      });

      // 4. Commit active room cleanly while incoming cube holds opacity=1 (zero flash!)
      onActiveRoomChange(nextRoom.id);

      // Release glide handle after React paints the new room
      requestAnimationFrame(() => {
        activeGlideRef.current = null;
        isTransitioningRef.current = false;
        setIsGliding(false);
        onTransitionStateChange?.(false);
      });
    },
    [activeRoom, rooms, onActiveRoomChange, onTransitionStateChange]
  );

  const handlePortalNavigate = useCallback(
    (hotspot: TourPortalHotspot) => {
      if (onHotspotNavigate) {
        onHotspotNavigate(hotspot);
      } else {
        void performRoomSwitch(hotspot.target, hotspot.position);
      }
    },
    [onHotspotNavigate, performRoomSwitch]
  );

  const handleClickPortal = useCallback(
    (hotspot: TourPortalHotspot) => {
      if (editMode) {
        onSelectHotspot?.(hotspot.id);
      } else {
        handlePortalNavigate(hotspot);
      }
    },
    [editMode, onSelectHotspot, handlePortalNavigate]
  );

  // Wheel FOV zoom inside the viewer
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY * 0.036;
      targetFovRef.current = THREE.MathUtils.clamp(
        targetFovRef.current + delta,
        36,
        92
      );
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, []);

  // Expose imperative handle
  useEffect(() => {
    if (!engineRef) return;
    engineRef.current = {
      switchRoom: performRoomSwitch,
      morphToTilePath,
      zoomIn: () => {
        targetFovRef.current = Math.max(36, targetFovRef.current - 12);
      },
      zoomOut: () => {
        targetFovRef.current = Math.min(92, targetFovRef.current + 12);
      },
      resetView: () => {
        targetFovRef.current = 74;
        controlsRef.current?.reset();
      },
      getCameraYawDeg: () => {
        const cam = controlsRef.current?.object;
        if (!cam) return 0;
        const d = new THREE.Vector3();
        cam.getWorldDirection(d);
        const rad = Math.atan2(d.x, -d.z);
        return Math.round(((THREE.MathUtils.radToDeg(rad) % 360) + 360) % 360);
      },
      getCameraPose: () => {
        const cam = controlsRef.current?.object as
          | THREE.PerspectiveCamera
          | undefined;
        if (!cam) return { yawDeg: 0, pitchDeg: 0, fov: 74 };
        const d = new THREE.Vector3();
        cam.getWorldDirection(d);
        const yawRad = Math.atan2(d.x, -d.z);
        const pitchRad = Math.asin(THREE.MathUtils.clamp(d.y, -1, 1));
        return {
          yawDeg: Number(
            (((THREE.MathUtils.radToDeg(yawRad) % 360) + 360) % 360).toFixed(1)
          ),
          pitchDeg: Number(THREE.MathUtils.radToDeg(pitchRad).toFixed(1)),
          fov: Number(("fov" in cam ? cam.fov : 74).toFixed(1)),
        };
      },
      getCenterFloorPoint: () => {
        const cam = controlsRef.current?.object;
        if (!cam) return [0, DEFAULT_FLOOR_Y, -1.5];
        const d = new THREE.Vector3();
        cam.getWorldDirection(d);
        const horizLen = Math.hypot(d.x, d.z) || 1;
        const dist = 1.55;
        return [
          Number(((d.x / horizLen) * dist).toFixed(3)),
          DEFAULT_FLOOR_Y,
          Number(((d.z / horizLen) * dist).toFixed(3)),
        ];
      },
    };
    return () => {
      engineRef.current = null;
    };
  }, [engineRef, performRoomSwitch, morphToTilePath]);

  const handleStreamStats = useCallback(
    (stats: TileStreamStats) => {
      onStreamStats?.(stats);
    },
    [onStreamStats]
  );

  // Subtle ambient Dubai Golden Hour / Twilight optical atmospheric veil
  const goldenGlowOpacity = useMemo(() => {
    // Peaks at 50 (Golden Hour)
    return Math.max(0, 1 - Math.abs(atmosphereValue - 50) / 50) * 0.24;
  }, [atmosphereValue]);

  const twilightVeilOpacity = useMemo(() => {
    // Rises smoothly from 55 -> 100 (Dubai Twilight)
    return Math.max(0, (atmosphereValue - 55) / 45) * 0.32;
  }, [atmosphereValue]);

  if (!activeRoom) return null;

  return (
    <div
      ref={containerRef}
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      className={`relative overflow-hidden bg-espresso select-none overscroll-contain ${className}`}
    >
      <div className="h-full w-full">
        <Canvas
          dpr={[1, 2]}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.NoToneMapping,
          }}
          camera={{ position: [0.008, 0, 0.008], fov: 74, near: 0.01, far: 100 }}
          onPointerMissed={() => {
            setActiveMaterialPinId(null);
            setActiveFurnitureId(null);
          }}
        >
          <OrbitControls
            ref={controlsRef}
            makeDefault
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.075}
            rotateSpeed={-0.48}
            autoRotate={autoOrbit && !editMode && !directorMode && !remoteGuestPose}
            autoRotateSpeed={0.38}
            minDistance={0.01}
            maxDistance={0.01}
            minPolarAngle={Math.PI * 0.14}
            maxPolarAngle={Math.PI * 0.92}
          />
          <CubemapRoomScene
            room={activeRoom}
            effectiveTilePath={effectiveTilePath}
            locale={locale}
            atmosphereValue={atmosphereValue}
            editMode={editMode}
            isGliding={isGliding}
            selectedHotspotId={selectedHotspotId}
            selectedFurnitureId={selectedFurnitureId}
            hoveredPortalId={hoveredPortalId}
            showMaterialPins={showMaterialPins}
            activeMaterialPinId={activeMaterialPinId}
            onToggleMaterialPin={(id) => {
              setActiveFurnitureId(null);
              setActiveMaterialPinId((prev) => (prev === id ? null : id));
            }}
            showFurnitureTags={showFurnitureTags}
            activeFurnitureId={activeFurnitureId}
            onSelectFurniture={(id) => {
              if (editMode) {
                onSelectFurniture?.(id);
              } else {
                setActiveMaterialPinId(null);
                setActiveFurnitureId((prev) => (prev === id ? null : id));
              }
            }}
            formatPriceAed={formatPriceAed}
            measurements={measurements}
            measureUnit={measureUnit}
            advisorPing={advisorPing}
            activeGlideRef={activeGlideRef}
            onHoverPortal={setHoveredPortalId}
            onClickPortal={handleClickPortal}
            onDoubleClickPortal={handlePortalNavigate}
            onStreamStats={handleStreamStats}
          />
          <FloorInteractionLayer
            hotspots={activeRoom.hotspots}
            editMode={editMode}
            placementMode={placementMode}
            furniturePlacementMode={furniturePlacementMode}
            measureMode={measureMode}
            measureUnit={measureUnit}
            measureAnchor={measureAnchor}
            locale={locale}
            pingMode={pingMode}
            controlsRef={controlsRef}
            onPortalWalk={handlePortalNavigate}
            onNearPortalChange={setHoveredPortalId}
            onSelectHotspot={onSelectHotspot}
            onMoveHotspot={onMoveHotspot}
            onPlaceHotspotAt={onPlaceHotspotAt}
            onPlaceFurnitureAt={onPlaceFurnitureAt}
            onMeasureClick={onMeasureClick}
            onDropLaserPing={onDropLaserPing}
          />
          <CameraRigController
            targetFovRef={targetFovRef}
            activeGlideRef={activeGlideRef}
            controlsRef={controlsRef}
            initialYawDeg={initialYawDeg}
            directorMode={directorMode}
            remoteGuestPose={remoteGuestPose}
            onFirstInteract={onFirstInteract}
            onUserInterruptDirector={onUserInterruptDirector}
          />
        </Canvas>
      </div>

      {/* Live Dubai Golden Hour Sun-Bloom Optical Overlay */}
      {goldenGlowOpacity > 0.01 && (
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: goldenGlowOpacity,
            background:
              "radial-gradient(ellipse 75% 55% at 78% 18%, rgba(255, 198, 128, 0.78), rgba(201, 146, 86, 0.22) 52%, transparent 80%)",
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Live Dubai Twilight Intimate Evening Veil */}
      {twilightVeilOpacity > 0.01 && (
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: twilightVeilOpacity,
            background:
              "radial-gradient(circle at 50% 45%, rgba(201, 152, 96, 0.14), rgba(14, 18, 28, 0.82) 85%)",
          }}
        />
      )}
    </div>
  );
}
