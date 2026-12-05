"use client";

import {
  ArchAtmosphereIcon,
  ArchChevronLeft,
  ArchChevronRight,
  ArchCloseIcon,
  ArchCoBrowseIcon,
  ArchDirectorIcon,
  ArchFurnitureIcon,
  ArchInfoIcon,
  ArchMaterialPinIcon,
  ArchPaletteIcon,
  ArchPan360Icon,
  ArchRulerIcon,
} from "../../components/ui/ArchitecturalIcons";

export type OnboardingHighlightKey =
  | "canvas"
  | "rooms"
  | "style"
  | "furniture"
  | "atmosphere"
  | "cinema"
  | "measure"
  | "materials"
  | "live"
  | "info";

type GuideStep = {
  id: OnboardingHighlightKey;
  title: { en: string; ar: string };
  description: { en: string; ar: string };
  buttonHint: { en: string; ar: string };
  icon: typeof ArchPan360Icon;
};

export const TOUR_GUIDE_STEPS: GuideStep[] = [
  {
    id: "canvas",
    title: {
      en: "Look Around & Walk Through Rooms",
      ar: "التجول والمشي داخل العقار 360°",
    },
    description: {
      en: "Drag anywhere on the screen to look 360°, scroll or pinch to zoom into 8K details, and tap the bronze rings on the floor to glide smoothly into the next room.",
      ar: "اسحب الشاشة في أي اتجاه للنظر بزاوية 360°، قرّب الشاشة لرؤية التفاصيل بدقة 8K، وانقر على الحلقات البرونزية في الأرضية للانتقال الانسيابي بين الغرف.",
    },
    buttonHint: {
      en: "Interactive 3D Space",
      ar: "المساحة التفاعلية",
    },
    icon: ArchPan360Icon,
  },
  {
    id: "rooms",
    title: {
      en: "Jump Directly to Any Room",
      ar: "التنقل السريع بين الغرف",
    },
    description: {
      en: "Use the room strip at the bottom to preview every space in the residence and step straight into any room with a single tap.",
      ar: "استخدم شريط الغرف بالأسفل لاستعراض جميع مساحات العقار بالصور والانتقال الفوري لأي غرفة بضغطة واحدة.",
    },
    buttonHint: {
      en: "Bottom Room Filmstrip",
      ar: "شريط الغرف السفلي",
    },
    icon: ArchPan360Icon,
  },
  {
    id: "style",
    title: {
      en: "Switch Furniture & Color Designs",
      ar: "تغيير ألوان وتصميم الأثاث",
    },
    description: {
      en: "Tap the Style button to see this exact room furnished in different color palettes and interior collections without losing your viewpoint.",
      ar: "اضغط على زر الألوان لتشاهد نفس الغرفة بأثاث وتنسيق ألوان مختلف أمامك مباشرة وبنفس زاوية النظر.",
    },
    buttonHint: {
      en: "Style Button (Palette Icon)",
      ar: "زر الألوان (أيقونة اللوحة)",
    },
    icon: ArchPaletteIcon,
  },
  {
    id: "furniture",
    title: {
      en: "Inspect Individual Furniture Pieces",
      ar: "تفاصيل كل قطعة أثاث",
    },
    description: {
      en: "Tap any tagged piece of furniture inside the room to view its designer brand, materials, exact dimensions, and value — or toggle tags on/off here.",
      ar: "انقر على أي بطاقة فوق الكنب أو الطاولات أو الثريات لمعرفة الماركة، الخامات، الأبعاد، والقيمة التقديرية — ويمكنك إظهارها أو إخفاؤها من هذا الزر.",
    },
    buttonHint: {
      en: "Furniture Button (Chair Icon)",
      ar: "زر الأثاث (أيقونة الكرسي)",
    },
    icon: ArchFurnitureIcon,
  },
  {
    id: "atmosphere",
    title: {
      en: "Dubai Live Lighting & Guided Cinema",
      ar: "إضاءة دبي الحية والجولة السينمائية",
    },
    description: {
      en: "Slide through Morning, Golden Hour, and Dubai Twilight lighting using the Sun button — or tap the Cinema icon for an automatic guided tour.",
      ar: "غيّر إضاءة الغرفة بين الصباح والغروب الذهبي والمساء عبر أيقونة الشمس، أو اضغط أيقونة السينما لجولة تلقائية متكاملة.",
    },
    buttonHint: {
      en: "Light & Cinema Controls",
      ar: "أزرار الإضاءة والسينما",
    },
    icon: ArchAtmosphereIcon,
  },
  {
    id: "measure",
    title: {
      en: "3D Laser Ruler & Material Secrets",
      ar: "القياس بالليزر وأسرار المواد",
    },
    description: {
      en: "Tap the Ruler icon and click two points on the floor to measure real distances in meters or feet. Tap the Diamond icon to inspect marble, lighting, and woodwork specs.",
      ar: "اضغط أيقونة المسطرة ثم انقر نقطتين على الأرضية لقياس المسافات بالمتر أو القدم، واضغط أيقونة الماسة لاكتشاف تفاصيل الرخام والأخشاب والإضاءة.",
    },
    buttonHint: {
      en: "Measure & Materials Icons",
      ar: "أيقونة القياس وأيقونة المواد",
    },
    icon: ArchRulerIcon,
  },
  {
    id: "live",
    title: {
      en: "Live Advisor Viewing & Residence Info",
      ar: "المعاينة الحية وتفاصيل العقار",
    },
    description: {
      en: "Invite a MANARA advisor into a synchronized live viewing session using the Live button, or tap Residence Info at the top for price, currency, and private booking.",
      ar: "ابدأ جلسة معاينة مشتركة مباشرة مع مستشار العقار عبر أيقونة المعاينة الحية، أو افتح تفاصيل العقار بالأعلى لمعرفة السعر بالعملات وحجز موعدك.",
    },
    buttonHint: {
      en: "Live Viewing & Residence Info",
      ar: "المعاينة الحية وتفاصيل العقار",
    },
    icon: ArchCoBrowseIcon,
  },
];

// Re-export icons used for secondary visual pairing if needed
export { ArchDirectorIcon, ArchMaterialPinIcon, ArchInfoIcon };

type TourOnboardingGuideProps = {
  stepIndex: number;
  onStepChange: (nextIndex: number) => void;
  onFinish: () => void;
  locale: "en" | "ar";
  isArabic: boolean;
};

export default function TourOnboardingGuide({
  stepIndex,
  onStepChange,
  onFinish,
  locale,
  isArabic,
}: TourOnboardingGuideProps) {
  const step = TOUR_GUIDE_STEPS[stepIndex] ?? TOUR_GUIDE_STEPS[0];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_GUIDE_STEPS.length - 1;

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className="pointer-events-none fixed inset-0 z-45 flex items-center justify-center px-4 pb-28 pt-16 sm:pb-24"
    >
      {/* Soft non-jarring backdrop only on center card area so highlighted bottom/top buttons remain clearly visible */}
      <div
        className="pointer-events-auto relative w-full max-w-md rounded-3xl border border-bronze/55 bg-espresso/92 p-5 text-travertine shadow-[0_36px_100px_rgba(0,0,0,0.75)] backdrop-blur-2xl sm:p-6"
        role="dialog"
        aria-modal="false"
        aria-label={step.title[locale]}
      >
        {/* Top Row: Step Counter + Skip */}
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-bronze/40 bg-bronze/15 px-3 py-1">
            <Icon className="h-3.5 w-3.5 text-bronze-light" />
            <span className="font-mono text-[11px] font-medium text-bronze-light">
              {String(stepIndex + 1).padStart(2, "0")} /{" "}
              {String(TOUR_GUIDE_STEPS.length).padStart(2, "0")}
            </span>
          </div>

          <button
            type="button"
            onClick={onFinish}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-sand/70 transition hover:bg-travertine/10 hover:text-travertine cursor-pointer"
          >
            <span>{isArabic ? "تخطي" : "Skip"}</span>
            <ArchCloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Title & Clear Copy */}
        <h3 className="font-editorial mt-4 text-2xl font-normal leading-snug text-travertine sm:text-[1.7rem]">
          {step.title[locale]}
        </h3>

        <p className="mt-2.5 text-xs leading-relaxed text-sand/85 sm:text-sm">
          {step.description[locale]}
        </p>

        {/* Highlighted Control Reference Pill */}
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-travertine/14 bg-travertine/[0.05] px-3 py-1.5 text-[11px] text-bronze-light">
          <span className="h-2 w-2 animate-pulse rounded-full bg-bronze-light" />
          <span>{step.buttonHint[locale]}</span>
        </div>

        {/* Progress Dots */}
        <div className="mt-5 flex items-center gap-1.5">
          {TOUR_GUIDE_STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onStepChange(idx)}
              aria-label={`Step ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === stepIndex
                  ? "w-7 bg-bronze-light"
                  : idx < stepIndex
                    ? "w-2.5 bg-bronze/65"
                    : "w-2 bg-travertine/20 hover:bg-travertine/40"
              }`}
            />
          ))}
        </div>

        {/* Bottom Navigation: Previous / Next (or Start Exploring) */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-travertine/12 pt-4">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
            className="inline-flex items-center gap-1.5 rounded-full border border-travertine/18 px-4 py-2 text-xs font-medium text-sand transition hover:border-bronze-light hover:text-travertine disabled:opacity-30 cursor-pointer disabled:cursor-default"
          >
            {isArabic ? (
              <ArchChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ArchChevronLeft className="h-3.5 w-3.5" />
            )}
            <span>{isArabic ? "السابق" : "Back"}</span>
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={onFinish}
              className="inline-flex items-center gap-2 rounded-full bg-bronze px-6 py-2.5 text-xs font-semibold text-travertine shadow-[0_12px_30px_rgba(166,124,82,0.45)] transition hover:bg-bronze-hover cursor-pointer"
            >
              <span>{isArabic ? "ابدأ الجولة الآن" : "Start Exploring"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onStepChange(
                  Math.min(TOUR_GUIDE_STEPS.length - 1, stepIndex + 1)
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-travertine px-6 py-2.5 text-xs font-semibold text-espresso transition hover:bg-sand cursor-pointer"
            >
              <span>{isArabic ? "التالي" : "Next"}</span>
              {isArabic ? (
                <ArchChevronLeft className="h-3.5 w-3.5" />
              ) : (
                <ArchChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
