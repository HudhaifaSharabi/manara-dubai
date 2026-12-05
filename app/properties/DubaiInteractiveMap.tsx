"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "../context/LanguageContext";
import { useCurrency } from "../context/CurrencyContext";
import type { Property } from "../data/properties";
import {
  ArchArrowUpRight,
  Spatial360Icon,
  ArchSuiteIcon,
  ArchAreaIcon,
  ArchPlusIcon,
  ArchMinusIcon,
} from "../components/ui/ArchitecturalIcons";

type DubaiInteractiveMapProps = {
  items: Property[];
  hoveredId: string | null;
  selectedId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
};

// Minimal TypeScript surface for Google Maps JS API (zero external @types required)
interface GoogleMapInstance {
  setCenter: (pos: { lat: number; lng: number }) => void;
  panTo: (pos: { lat: number; lng: number }) => void;
  setZoom: (zoom: number) => void;
  getZoom: () => number | undefined;
  fitBounds: (bounds: unknown, padding?: number | { top: number; right: number; bottom: number; left: number }) => void;
}

interface GoogleOverlayView {
  setMap: (map: GoogleMapInstance | null) => void;
  getProjection: () => {
    fromLatLngToDivPixel: (latLng: unknown) => { x: number; y: number } | null;
  } | null;
  getPanes: () => { overlayMouseTarget: HTMLElement } | null;
  onAdd(): void;
  draw(): void;
  onRemove(): void;
}

interface GoogleMapsNamespace {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => GoogleMapInstance;
  LatLng: new (lat: number, lng: number) => unknown;
  LatLngBounds: new () => { extend: (pos: { lat: number; lng: number }) => void };
  OverlayView: new () => GoogleOverlayView;
}

declare global {
  interface Window {
    google?: { maps?: GoogleMapsNamespace };
  }
}

// Bespoke MANARA Luxury Architectural Map Styling (Deep Espresso + Burnished Bronze + Zero Clutter)
const MANARA_DUBAI_MAP_STYLES = [
  { elementType: "geometry", stylers: [{ color: "#191614" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#161412" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#a89885" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d6be9f" }],
  },
  {
    featureType: "administrative.neighborhood",
    elementType: "labels.text.fill",
    stylers: [{ color: "#c9a67e" }],
  },
  {
    featureType: "poi",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ visibility: "on" }, { color: "#1f1c18" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#28221e" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1d1916" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry",
    stylers: [{ color: "#362d26" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#574331" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#3b2d21" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8c7b69" }],
  },
  {
    featureType: "transit",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0f0e0d" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6e6154" }],
  },
];

const DUBAI_DEFAULT_CENTER = { lat: 25.146, lng: 55.215 };
const DUBAI_DEFAULT_ZOOM = 11.4;

let googleMapsScriptPromise: Promise<GoogleMapsNamespace> | null = null;

function loadGoogleMapsApi(apiKey: string): Promise<GoogleMapsNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window unavailable"));
  }
  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }
  if (googleMapsScriptPromise) {
    return googleMapsScriptPromise;
  }

  googleMapsScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-manara-gmaps="true"]',
    );
    if (existing) {
      existing.addEventListener("load", () => {
        if (window.google?.maps) resolve(window.google.maps);
        else reject(new Error("Google Maps loaded without namespace"));
      });
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Google Maps")),
      );
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.dataset.manaraGmaps = "true";
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps namespace missing"));
    };
    script.onerror = () => {
      googleMapsScriptPromise = null;
      reject(new Error("Failed to load Google Maps script"));
    };
    document.head.appendChild(script);
  });

  return googleMapsScriptPromise;
}

type PinHandle = {
  id: string;
  overlay: GoogleOverlayView;
  button: HTMLButtonElement;
  dot: HTMLSpanElement;
  ring: HTMLSpanElement;
};

/** Helper outside component so React Compiler stays 100% happy */
function createPricePinOverlay(
  gmaps: GoogleMapsNamespace,
  latLng: unknown,
  wrapper: HTMLDivElement,
): GoogleOverlayView {
  const overlay = new gmaps.OverlayView();
  overlay.onAdd = function () {
    const panes = this.getPanes();
    panes?.overlayMouseTarget.appendChild(wrapper);
  };
  overlay.draw = function () {
    const projection = this.getProjection();
    if (!projection) return;
    const pt = projection.fromLatLngToDivPixel(latLng);
    if (pt) {
      wrapper.style.left = `${pt.x}px`;
      wrapper.style.top = `${pt.y}px`;
    }
  };
  overlay.onRemove = function () {
    wrapper.parentNode?.removeChild(wrapper);
  };
  return overlay;
}

/**
 * REAL GOOGLE MAPS DUBAI ENCLAVE MAP
 * Styled in MANARA Deep Espresso & Burnished Bronze with live HTML Price Pill Overlays,
 * two-way hover & click synchronization, smooth pan-to-selected, and architectural zoom controls.
 */
export default function DubaiInteractiveMap({
  items,
  hoveredId,
  selectedId,
  onHover,
  onSelect,
}: DubaiInteractiveMapProps) {
  const { locale, isArabic, t } = useLanguage();
  const { formatPrice } = useCurrency();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<GoogleMapInstance | null>(null);
  const pinsRef = useRef<PinHandle[]>([]);

  const onHoverRef = useRef(onHover);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onHoverRef.current = onHover;
    onSelectRef.current = onSelect;
  }, [onHover, onSelect]);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const [mapStatus, setMapStatus] = useState<"loading" | "ready" | "error">(
    apiKey ? "loading" : "error",
  );

  const activeId = hoveredId ?? selectedId ?? items[0]?.id ?? null;
  const activeProperty = items.find((p) => p.id === activeId) ?? items[0];

  // 1. Initialize Real Google Maps Instance once
  useEffect(() => {
    if (!apiKey || !mapContainerRef.current) return;
    let cancelled = false;

    loadGoogleMapsApi(apiKey)
      .then((gmaps) => {
        if (cancelled || !mapContainerRef.current) return;

        const map = new gmaps.Map(mapContainerRef.current, {
          center: DUBAI_DEFAULT_CENTER,
          zoom: DUBAI_DEFAULT_ZOOM,
          styles: MANARA_DUBAI_MAP_STYLES,
          disableDefaultUI: true,
          gestureHandling: "greedy",
          backgroundColor: "#161412",
          clickableIcons: false,
          minZoom: 10,
          maxZoom: 17,
        });

        mapInstanceRef.current = map;
        setMapStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setMapStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  // 2. Render & Synchronize Custom Luxury Price Pill Overlays whenever items/currency/locale change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const gmaps = window.google?.maps;
    if (mapStatus !== "ready" || !map || !gmaps) return;

    // Clean up old pins
    pinsRef.current.forEach((p) => p.overlay.setMap(null));
    pinsRef.current = [];

    const bounds = new gmaps.LatLngBounds();

    items.forEach((prop) => {
      const priceText = formatPrice(prop.priceAed, locale);
      const latLng = new gmaps.LatLng(prop.coordinates.lat, prop.coordinates.lng);
      bounds.extend(prop.coordinates);

      // Build crisp bespoke HTML Price Pin
      const wrapper = document.createElement("div");
      wrapper.style.position = "absolute";
      wrapper.style.transform = "translate(-50%, -50%)";
      wrapper.style.transition = "transform 260ms cubic-bezier(0.22,1,0.36,1), z-index 0s";
      wrapper.style.zIndex = "10";

      const ring = document.createElement("span");
      ring.className =
        "pointer-events-none absolute -inset-1.5 rounded-full bg-bronze-light/40 animate-ping hidden";

      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", `${prop.title[locale]} — ${priceText}`);
      button.className =
        "relative inline-flex items-center gap-1.5 rounded-full border border-travertine/30 bg-espresso/92 px-3 py-1.5 text-[11px] font-semibold text-travertine whitespace-nowrap shadow-[0_10px_28px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all duration-200 cursor-pointer hover:border-bronze-light";

      const dot = document.createElement("span");
      dot.className = "h-1.5 w-1.5 rounded-full bg-bronze-light shrink-0";

      const label = document.createElement("span");
      label.className = "tabular-nums";
      label.textContent = priceText;

      button.appendChild(dot);
      button.appendChild(label);
      wrapper.appendChild(ring);
      wrapper.appendChild(button);

      button.addEventListener("mouseenter", () => onHoverRef.current(prop.id));
      button.addEventListener("mouseleave", () => onHoverRef.current(null));
      button.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelectRef.current(prop.id);
      });

      const overlay = createPricePinOverlay(gmaps, latLng, wrapper);
      overlay.setMap(map);

      pinsRef.current.push({
        id: prop.id,
        overlay,
        button,
        dot,
        ring,
      });
    });

    if (items.length > 1) {
      map.fitBounds(bounds, { top: 75, right: 55, bottom: 135, left: 55 });
    } else if (items.length === 1) {
      map.panTo(items[0].coordinates);
      map.setZoom(13);
    }

    return () => {
      pinsRef.current.forEach((p) => p.overlay.setMap(null));
      pinsRef.current = [];
    };
  }, [items, locale, formatPrice, mapStatus]);

  // 3. Real-time Two-Way Highlight + Smooth Pan on Selection
  useEffect(() => {
    pinsRef.current.forEach(({ id, button, dot, ring }) => {
      const isActive = id === activeId;
      const wrapper = button.parentElement;
      if (wrapper) {
        wrapper.style.zIndex = isActive ? "40" : "10";
        wrapper.style.transform = isActive
          ? "translate(-50%, -50%) scale(1.12)"
          : "translate(-50%, -50%) scale(1)";
      }

      if (isActive) {
        button.className =
          "relative inline-flex items-center gap-1.5 rounded-full border border-sand bg-bronze px-3.5 py-1.5 text-[11px] font-semibold text-travertine whitespace-nowrap shadow-[0_14px_34px_rgba(166,124,82,0.7)] transition-all duration-200 cursor-pointer";
        dot.className = "h-1.5 w-1.5 rounded-full bg-travertine shrink-0";
        ring.classList.remove("hidden");
      } else {
        button.className =
          "relative inline-flex items-center gap-1.5 rounded-full border border-travertine/30 bg-espresso/92 px-3 py-1.5 text-[11px] font-semibold text-travertine whitespace-nowrap shadow-[0_10px_28px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all duration-200 cursor-pointer hover:border-bronze-light";
        dot.className = "h-1.5 w-1.5 rounded-full bg-bronze-light shrink-0";
        ring.classList.add("hidden");
      }
    });
  }, [activeId]);

  // Gently pan Google Map when user clicks a pin
  useEffect(() => {
    if (!selectedId || !mapInstanceRef.current) return;
    const target = items.find((p) => p.id === selectedId);
    if (target) {
      mapInstanceRef.current.panTo(target.coordinates);
    }
  }, [selectedId, items]);

  const handleZoom = (delta: number) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const current = map.getZoom() ?? 11;
    map.setZoom(Math.max(10, Math.min(17, current + delta)));
  };

  const handleResetView = () => {
    const map = mapInstanceRef.current;
    const gmaps = window.google?.maps;
    if (!map || !gmaps) return;
    if (items.length > 1) {
      const bounds = new gmaps.LatLngBounds();
      items.forEach((p) => bounds.extend(p.coordinates));
      map.fitBounds(bounds, { top: 75, right: 55, bottom: 135, left: 55 });
    } else {
      map.setCenter(DUBAI_DEFAULT_CENTER);
      map.setZoom(DUBAI_DEFAULT_ZOOM);
    }
  };

  return (
    <div
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      onWheel={(e) => e.stopPropagation()}
      className="relative h-full min-h-[540px] w-full overflow-hidden overscroll-contain bg-espresso text-travertine border border-espresso/15 shadow-[0_32px_90px_-32px_rgba(22,20,18,0.45)]"
    >
      {/* Real Google Maps Canvas */}
      <div ref={mapContainerRef} className="h-full w-full" />

      {/* Loading / Unavailable Subtle Overlay */}
      {mapStatus !== "ready" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-espresso px-6 text-center">
          <p className="font-editorial text-2xl text-sand">
            {mapStatus === "loading"
              ? isArabic
                ? "جاري تحميل خريطة دبي..."
                : "Loading Live Dubai Map..."
              : isArabic
                ? "تعذر الاتصال بخريطة Google Maps حالياً"
                : "Unable to load Google Maps right now"}
          </p>
          {mapStatus === "error" && (
            <p className="mt-2 max-w-sm text-xs text-travertine/55">
              {isArabic
                ? "تأكد من تفعيل Maps JavaScript API لمفتاحك واتصالك بالإنترنت."
                : "Verify that Maps JavaScript API is enabled for your key and your connection is active."}
            </p>
          )}
        </div>
      )}

      {/* Top Architectural Overlay: Badge + Minimalist Zoom & Reset Controls */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 border border-travertine/18 bg-espresso/82 px-3.5 py-2 text-[11px] text-sand backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-bronze-light" />
          <span
            className={
              isArabic ? "tracking-normal text-xs" : "tracking-[0.2em] uppercase"
            }
          >
            {isArabic ? "خريطة دبي الحية" : "LIVE DUBAI MAP"} · {items.length}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleResetView}
            className="border border-travertine/20 bg-espresso/82 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-travertine/85 backdrop-blur-md transition hover:border-bronze hover:text-sand cursor-pointer"
          >
            {isArabic ? "كل دبي" : "Fit All"}
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1)}
            aria-label="Zoom In"
            className="inline-flex h-8 w-8 items-center justify-center border border-travertine/20 bg-espresso/82 text-travertine backdrop-blur-md transition hover:border-bronze hover:text-bronze-light cursor-pointer"
          >
            <ArchPlusIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-1)}
            aria-label="Zoom Out"
            className="inline-flex h-8 w-8 items-center justify-center border border-travertine/20 bg-espresso/82 text-travertine backdrop-blur-md transition hover:border-bronze hover:text-bronze-light cursor-pointer"
          >
            <ArchMinusIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom Floating Active Residence Preview Card */}
      {activeProperty && (
        <div className="absolute inset-x-4 bottom-4 z-30">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 border border-travertine/18 bg-espresso/92 p-3.5 backdrop-blur-xl shadow-2xl">
            <Link
              href={`/property/${activeProperty.id}`}
              className="relative h-24 sm:h-20 w-full sm:w-32 shrink-0 overflow-hidden bg-espresso-soft"
            >
              <Image
                src={activeProperty.image}
                alt={activeProperty.title[locale]}
                fill
                sizes="160px"
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </Link>

            <div className="min-w-0 flex-1 text-start">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-bronze-light">
                {activeProperty.code} · {activeProperty.location[locale]}
              </p>
              <h3 className="font-editorial mt-0.5 truncate text-xl text-travertine">
                <Link
                  href={`/property/${activeProperty.id}`}
                  className="hover:text-sand transition-colors"
                >
                  {activeProperty.title[locale]}
                </Link>
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-travertine/65">
                <span className="font-editorial text-base font-semibold text-sand tabular-nums">
                  {formatPrice(activeProperty.priceAed, locale)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ArchSuiteIcon className="h-3.5 w-3.5 text-bronze-light" />
                  {activeProperty.beds}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ArchAreaIcon className="h-3.5 w-3.5 text-bronze-light" />
                  {activeProperty.areaSqFt.toLocaleString()}{" "}
                  {t.featured.areaUnit}
                </span>
              </div>
            </div>

            <div className="flex sm:flex-col items-center gap-2 shrink-0">
              <Link
                href={`/property/${activeProperty.id}`}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-full bg-travertine px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-espresso transition hover:bg-bronze hover:text-travertine whitespace-nowrap"
              >
                <span>{isArabic ? "التفاصيل" : "Explore"}</span>
                <ArchArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={activeProperty.tourUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-bronze/60 px-3.5 py-1.5 text-[11px] font-medium text-sand transition hover:bg-bronze hover:text-travertine whitespace-nowrap"
              >
                <Spatial360Icon className="h-3.5 w-3.5" />
                <span>360°</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
