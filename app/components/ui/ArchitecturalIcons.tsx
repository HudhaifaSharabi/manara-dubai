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
  Compass,
  ArrowsOut,
  ArrowsIn,
  Play,
  Pause,
  Info,
  Eye,
  EyeSlash,
  ArrowLeft,
  NavigationArrow,
  SlidersHorizontal,
  PlusCircle,
  Trash,
  FloppyDisk,
  FolderOpen,
  ArrowCounterClockwise,
  CursorClick,
  Copy,
  SunHorizon,
  FilmSlate,
  Ruler,
  UsersThree,
  Diamond,
  Crosshair,
  Broadcast,
  Armchair,
  Palette,
  Question,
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

export function ArchCompassIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Compass weight="light" className={className} {...props} />;
}

export function ArchFullscreenIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <ArrowsOut weight="light" className={className} {...props} />;
}

export function ArchExitFullscreenIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <ArrowsIn weight="light" className={className} {...props} />;
}

export function ArchPlayIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Play weight="light" className={className} {...props} />;
}

export function ArchPauseIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Pause weight="light" className={className} {...props} />;
}

export function ArchInfoIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Info weight="light" className={className} {...props} />;
}

export function ArchEyeIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Eye weight="light" className={className} {...props} />;
}

export function ArchEyeSlashIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <EyeSlash weight="light" className={className} {...props} />;
}

export function ArchArrowLeft({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <ArrowLeft weight="light" className={className} {...props} />;
}

export function ArchNavigationIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <NavigationArrow weight="light" className={className} {...props} />;
}

export function ArchSlidersIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <SlidersHorizontal weight="light" className={className} {...props} />;
}

export function ArchAddPinIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <PlusCircle weight="light" className={className} {...props} />;
}

export function ArchTrashIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Trash weight="light" className={className} {...props} />;
}

export function ArchSaveIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <FloppyDisk weight="light" className={className} {...props} />;
}

export function ArchFolderIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <FolderOpen weight="light" className={className} {...props} />;
}

export function ArchResetIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <ArrowCounterClockwise weight="light" className={className} {...props} />;
}

export function ArchCursorPinIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <CursorClick weight="light" className={className} {...props} />;
}

export function ArchCopyIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Copy weight="light" className={className} {...props} />;
}

export function ArchAtmosphereIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <SunHorizon weight="light" className={className} {...props} />;
}

export function ArchDirectorIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <FilmSlate weight="light" className={className} {...props} />;
}

export function ArchRulerIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Ruler weight="light" className={className} {...props} />;
}

export function ArchCoBrowseIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <UsersThree weight="light" className={className} {...props} />;
}

export function ArchMaterialPinIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Diamond weight="light" className={className} {...props} />;
}

export function ArchLaserIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Crosshair weight="light" className={className} {...props} />;
}

export function ArchBroadcastIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Broadcast weight="light" className={className} {...props} />;
}

export function ArchFurnitureIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Armchair weight="light" className={className} {...props} />;
}

export function ArchPaletteIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Palette weight="light" className={className} {...props} />;
}

export function ArchHelpIcon({ className = "h-4 w-4", ...props }: ArchIconProps) {
  return <Question weight="light" className={className} {...props} />;
}
