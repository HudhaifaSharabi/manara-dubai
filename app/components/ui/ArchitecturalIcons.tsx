"use client";

import {
  Aperture,
  Globe,
  ArrowUpRight,
  ArrowDownRight,
  ArrowUp,
  CaretLeft,
  CaretRight,
  X,
  Plus,
  Minus,
  MapPin,
  EnvelopeSimple,
  Phone,
  Clock,
  BookmarkSimple,
  Columns,
  Export,
  Check,
  Bed,
  Bathtub,
  FrameCorners,
  ArrowsHorizontal,
  Sparkle,
  WhatsappLogo,
  Calculator,
  VideoCamera,
  CalendarBlank,
  Images,
  type IconProps as PhosphorIconProps,
} from "@phosphor-icons/react";

type ArchIconProps = Omit<PhosphorIconProps, "weight"> & {
  filled?: boolean;
};

export function Spatial360Icon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Aperture weight="light" className={className} {...props} />;
}

export function LanguageMeridianIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Globe weight="light" className={className} {...props} />;
}

export function ArchArrowUpRight({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <ArrowUpRight weight="light" className={className} {...props} />;
}

export function ArchArrowDownRight({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <ArrowDownRight weight="light" className={className} {...props} />;
}

export function ArchArrowUp({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <ArrowUp weight="light" className={className} {...props} />;
}

export function ArchChevronLeft({ className = "h-5 w-5", ...props }: ArchIconProps) {
  return <CaretLeft weight="light" className={className} {...props} />;
}

export function ArchChevronRight({ className = "h-5 w-5", ...props }: ArchIconProps) {
  return <CaretRight weight="light" className={className} {...props} />;
}

export function ArchCloseIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <X weight="light" className={className} {...props} />;
}

export function ArchPlusIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Plus weight="light" className={className} {...props} />;
}

export function ArchMinusIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Minus weight="light" className={className} {...props} />;
}

export function ArchPinIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <MapPin weight="light" className={className} {...props} />;
}

export function ArchMailIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <EnvelopeSimple weight="light" className={className} {...props} />;
}

export function ArchConciergeLineIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Phone weight="light" className={className} {...props} />;
}

export function ArchClockIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Clock weight="light" className={className} {...props} />;
}

export function ArchBookmarkIcon({
  className = "h-4 w-4",
  filled = false,
  ...props
}: ArchIconProps) {
  return (
    <BookmarkSimple
      weight={filled ? "fill" : "light"}
      className={className}
      {...props}
    />
  );
}

export function ArchCompareIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Columns weight="light" className={className} {...props} />;
}

export function ArchShareIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Export weight="light" className={className} {...props} />;
}

export function ArchCheckIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Check weight="light" className={className} {...props} />;
}

export function ArchSuiteIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Bed weight="light" className={className} {...props} />;
}

export function ArchBathIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Bathtub weight="light" className={className} {...props} />;
}

export function ArchAreaIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <FrameCorners weight="light" className={className} {...props} />;
}

export function ArchPan360Icon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <ArrowsHorizontal weight="light" className={className} {...props} />;
}

export function ArchZenithStarIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Sparkle weight="light" className={className} {...props} />;
}

export function ArchWhatsAppIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <WhatsappLogo weight="light" className={className} {...props} />;
}

export function ArchCalculatorIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Calculator weight="light" className={className} {...props} />;
}

export function ArchVideoCallIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <VideoCamera weight="light" className={className} {...props} />;
}

export function ArchCalendarIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <CalendarBlank weight="light" className={className} {...props} />;
}

export function ArchGalleryIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Images weight="light" className={className} {...props} />;
}
