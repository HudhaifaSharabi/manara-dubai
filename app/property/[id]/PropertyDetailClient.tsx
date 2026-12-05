"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import PropertyGallery from "./PropertyGallery";
import PropertyTour360 from "./PropertyTour360";
import PropertyInvestmentCalculator from "./PropertyInvestmentCalculator";
import ArtisticPropertyCard from "../../components/ArtisticPropertyCard";
import CompareTray from "../../components/ui/CompareTray";
import DubaiInteractiveMap from "../../properties/DubaiInteractiveMap";
import { useLanguage } from "../../context/LanguageContext";
import {
  CURRENCY_LIST,
  useCurrency,
  type CurrencyCode,
} from "../../context/CurrencyContext";
import { usePortfolio } from "../../context/PortfolioContext";
import { properties, type Property } from "../../data/properties";
import {
  ArchPinIcon,
  ArchCheckIcon,
  ArchBookmarkIcon,
  ArchCompareIcon,
  ArchShareIcon,
  Spatial360Icon,
  ArchGalleryIcon,
  ArchWhatsAppIcon,
  ArchVideoCallIcon,
  ArchCalendarIcon,
} from "../../components/ui/ArchitecturalIcons";

type PropertyDetailClientProps = {
  property: Property;
};

type ViewingMode = "in-person" | "video";

export default function PropertyDetailClient({
  property,
}: PropertyDetailClientProps) {
  const { locale, t, isArabic } = useLanguage();
  const { currency, setCurrency, formatPrice } = useCurrency();
  const { isFavorite, isCompared, toggleFavorite, toggleCompare } =
    usePortfolio();

  const [mediaMode, setMediaMode] = useState<"photos" | "360">("photos");
  const [viewingMode, setViewingMode] = useState<ViewingMode>("in-person");
  const [timeSlot, setTimeSlot] = useState("14:00");
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const title = property.title[locale];
  const location = property.location[locale];
  const price = formatPrice(property.priceAed, locale);
  const status = property.status[locale];
  const tag = property.tag?.[locale];
  const description = property.description[locale];
  const highlights = property.highlights[locale];
  const amenities = property.amenities[locale];
  const gallery = property.gallery.length ? property.gallery : [property.image];

  const favorited = isFavorite(property.id);
  const compared = isCompared(property.id);

  const similarProperties = properties
    .filter((item) => item.id !== property.id)
    .slice(0, 3);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/property/${property.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Ignore share cancel
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  // Pre-filled Smart WhatsApp Concierge Message (EN / AR)
  const buildWhatsAppHref = () => {
    const modeLabel =
      viewingMode === "in-person"
        ? isArabic
          ? "معاينة حضورية في دبي"
          : "an in-person viewing in Dubai"
        : isArabic
          ? "مكالمة فيديو مباشرة"
          : "a live video tour";

    const msg = isArabic
      ? `مرحباً منارة دبي، أرغب في ترتيب ${modeLabel} لعقار "${title}" (${property.code}) بسعر ${price}.`
      : `Hello MANARA Dubai, I would like to arrange ${modeLabel} for "${title}" (${property.code}) listed at ${price}.`;

    return `https://wa.me/97145193600?text=${encodeURIComponent(msg)}`;
  };

  const timeSlots = [
    { value: "10:00", en: "10:00 AM", ar: "10:00 ص" },
    { value: "14:00", en: "2:00 PM", ar: "2:00 م" },
    { value: "17:30", en: "5:30 PM", ar: "5:30 م" },
  ];

  return (
    <div className="relative min-h-screen bg-espresso">
      <Navbar initialSurface="light" />

      <main className="relative z-10 min-h-screen bg-travertine travertine-grain text-espresso md:rounded-b-[36px] shadow-[0_36px_90px_-24px_rgba(22,20,18,0.65)] overflow-x-clip">
        <div className="relative pb-24 pt-28 md:pt-32">
          <div className="container mx-auto px-5 md:px-8">
            {/* Top Bar: Breadcrumb + Working Micro-Actions + Multi-Currency Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-umber">
                <Link
                  href="/"
                  className="rounded-full border border-espresso/10 bg-alabaster px-3.5 py-1.5 transition hover:border-bronze hover:text-bronze"
                >
                  {t.property.breadcrumbHome}
                </Link>
                <span className="h-px w-6 bg-bronze/60" />
                <Link
                  href="/#collection"
                  className="rounded-full border border-espresso/10 bg-alabaster px-3.5 py-1.5 transition hover:border-bronze hover:text-bronze"
                >
                  {t.property.breadcrumbCollection}
                </Link>
                <span className="h-px w-6 bg-bronze/60" />
                <span className="font-mono text-bronze">{property.code}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Inline Multi-Currency Switcher */}
                <div className="inline-flex items-center rounded-full border border-espresso/12 bg-alabaster p-0.5">
                  {CURRENCY_LIST.map((code: CurrencyCode) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] transition cursor-pointer ${
                        currency === code
                          ? "bg-espresso text-travertine"
                          : "text-umber hover:text-espresso"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>

                {/* Working Save / Compare / Share Buttons */}
                <button
                  type="button"
                  onClick={() => toggleFavorite(property.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    favorited
                      ? "border-bronze bg-bronze text-travertine"
                      : "border-espresso/15 bg-alabaster text-espresso hover:border-bronze"
                  }`}
                >
                  <ArchBookmarkIcon className="h-3.5 w-3.5" filled={favorited} />
                  <span className="hidden sm:inline">
                    {favorited
                      ? isArabic
                        ? "محفوظ"
                        : "Saved"
                      : isArabic
                        ? "حفظ"
                        : "Save"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompare(property.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    compared
                      ? "border-espresso bg-espresso text-travertine"
                      : "border-espresso/15 bg-alabaster text-espresso hover:border-bronze"
                  }`}
                >
                  <ArchCompareIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {isArabic ? "مقارنة" : "Compare"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-full border border-espresso/15 bg-alabaster px-3.5 py-1.5 text-xs font-medium text-espresso transition hover:border-bronze cursor-pointer"
                >
                  {copied ? (
                    <ArchCheckIcon className="h-3.5 w-3.5 text-bronze" />
                  ) : (
                    <ArchShareIcon className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {copied
                      ? isArabic
                        ? "تم النسخ"
                        : "Copied"
                      : isArabic
                        ? "مشاركة"
                        : "Share"}
                  </span>
                </button>
              </div>
            </div>

            {/* Residence Header & Price Card */}
            <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
              <div className="max-w-2xl">
                <p
                  className={`text-xs font-semibold text-bronze ${
                    isArabic
                      ? "tracking-normal text-sm"
                      : "tracking-[0.22em] uppercase"
                  }`}
                >
                  {location}
                </p>
                <h1 className="font-editorial mt-3 text-4xl sm:text-5xl md:text-6xl font-normal text-espresso leading-tight">
                  {title}
                </h1>
                <p className="mt-3 text-base text-umber leading-relaxed">
                  {isArabic
                    ? "تجوّل داخل كل غرفة بتقنية 360°، واحسب التمويل والعائد المتوقع مباشرة من هذه الصفحة."
                    : "Explore every room in interactive 360°, compare finishes, and calculate your payment and rental return right here."}
                </p>
              </div>

              <div className="w-full sm:w-auto sm:min-w-[270px] rounded-2xl border border-espresso/10 bg-alabaster p-6 shadow-[0_24px_60px_-34px_rgba(22,20,18,0.18)]">
                <div className="flex items-center justify-between gap-3">
                  <p
                    className={`text-[11px] font-medium text-stone ${
                      isArabic
                        ? "tracking-normal text-xs"
                        : "tracking-[0.2em] uppercase"
                    }`}
                  >
                    {t.property.guidePrice}
                  </p>
                  <span className="rounded-full bg-sand-soft px-2.5 py-0.5 text-[11px] font-medium text-bronze">
                    {isArabic
                      ? `عائد ~${property.estimatedYieldPct}%`
                      : `~${property.estimatedYieldPct}% Est. Yield`}
                  </span>
                </div>
                <p className="font-editorial mt-2 text-3xl font-semibold text-espresso tabular-nums">
                  {price}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-espresso px-3.5 py-1 text-xs font-medium text-travertine">
                    {status}
                  </span>
                  {tag ? (
                    <span className="rounded-full bg-bronze px-3.5 py-1 text-xs font-medium text-travertine">
                      {tag}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Key Stats Strip */}
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: t.property.stats.beds, value: `${property.beds}` },
                { label: t.property.stats.baths, value: `${property.baths}` },
                {
                  label: t.property.stats.area,
                  value: `${property.areaSqFt.toLocaleString()} ${t.featured.areaUnit}`,
                },
                {
                  label: t.property.stats.type,
                  value: property.specs[0]?.value[locale] ?? "",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-espresso/10 bg-alabaster p-5"
                >
                  <p
                    className={`text-[11px] text-stone ${
                      isArabic
                        ? "tracking-normal text-xs"
                        : "tracking-[0.18em] uppercase"
                    }`}
                  >
                    {stat.label}
                  </p>
                  <p className="font-editorial mt-2 text-2xl font-medium text-espresso">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* ================================================================
                MEDIA STAGE SWITCHER: ARCHITECTURAL GALLERY <-> LAZY 360° TOUR
                ================================================================ */}
            <div className="mt-12">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex items-center rounded-full border border-espresso/12 bg-alabaster p-1 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setMediaMode("photos")}
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition cursor-pointer ${
                      mediaMode === "photos"
                        ? "bg-espresso text-travertine"
                        : "text-umber hover:text-espresso"
                    }`}
                  >
                    <ArchGalleryIcon className="h-4 w-4" />
                    <span>{isArabic ? "معرض الصور" : "Photo Gallery"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMediaMode("360")}
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition cursor-pointer ${
                      mediaMode === "360"
                        ? "bg-bronze text-travertine"
                        : "text-umber hover:text-espresso"
                    }`}
                  >
                    <Spatial360Icon className="h-4 w-4" />
                    <span>
                      {isArabic
                        ? "جولة تفاعلية 360°"
                        : "Interactive 360° Tour"}
                    </span>
                  </button>
                </div>

                <span className="text-xs text-stone">
                  {mediaMode === "360"
                    ? isArabic
                      ? "اسحب للاستكشاف واضغط النقاط البرونزية للتفاصيل"
                      : "Drag to explore and tap bronze points for details"
                    : isArabic
                      ? "اضغط على أي صورة للتكبير بملء الشاشة"
                      : "Click any photograph to open full-screen view"}
                </span>
              </div>

              {mediaMode === "360" ? (
                <PropertyTour360
                  propertyId={property.id}
                  title={title}
                  tourUrl={property.tourUrl}
                />
              ) : (
                <PropertyGallery
                  title={title}
                  images={gallery}
                  tourUrl={property.tourUrl}
                />
              )}
            </div>

            {/* ================================================================
                MAIN CONTENT + STICKY BOOKING & SMART WHATSAPP SIDEBAR
                ================================================================ */}
            <div className="mt-14 grid gap-10 lg:grid-cols-12 items-start">
              <div className="space-y-8 lg:col-span-8">
                {/* Overview, Highlights & Amenities */}
                <section className="rounded-2xl border border-espresso/10 bg-alabaster p-7 md:p-9">
                  <h3 className="font-editorial text-3xl font-normal text-espresso">
                    {t.property.overview}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-umber">
                    {description}
                  </p>

                  <div className="mt-8 grid gap-8 border-t border-espresso/10 pt-8 md:grid-cols-2">
                    <div>
                      <h4 className="font-editorial text-2xl text-espresso">
                        {t.property.highlights}
                      </h4>
                      <ul className="mt-4 space-y-3 text-sm text-umber">
                        {highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-bronze shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-editorial text-2xl text-espresso">
                        {t.property.amenities}
                      </h4>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {amenities.map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-espresso/10 bg-sand-soft px-3.5 py-1.5 text-xs font-medium text-espresso"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Dubai Investment & 4% DLD Calculator */}
                <PropertyInvestmentCalculator
                  priceAed={property.priceAed}
                  estimatedYieldPct={property.estimatedYieldPct}
                />

                {/* Detailed Specifications */}
                <section className="rounded-2xl border border-espresso/10 bg-alabaster p-7 md:p-9">
                  <h3 className="font-editorial text-3xl font-normal text-espresso">
                    {t.property.specifications}
                  </h3>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {property.specs.map((spec) => (
                      <div
                        key={spec.label.en}
                        className="rounded-xl bg-sand-soft/75 p-4 border border-espresso/5"
                      >
                        <p className="text-xs text-stone">
                          {spec.label[locale]}
                        </p>
                        <p className="mt-1.5 text-base font-medium text-espresso">
                          {spec.value[locale]}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Real Live Google Map of the Residence Enclave */}
                <section className="rounded-2xl border border-espresso/10 bg-alabaster p-7 md:p-9">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="font-editorial text-3xl font-normal text-espresso">
                        {t.property.locationHeading}
                      </h3>
                      <p className="mt-1.5 flex items-center gap-2 text-sm text-umber">
                        <ArchPinIcon className="h-4 w-4 text-bronze shrink-0" />
                        <span>
                          {location} — {t.property.locationSuffix}
                        </span>
                      </p>
                    </div>
                    <a
                      href={buildWhatsAppHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-espresso/20 bg-travertine px-4 py-2 text-xs font-medium text-espresso transition hover:border-bronze hover:text-bronze"
                    >
                      {t.property.openMap}
                    </a>
                  </div>

                  <div className="mt-5 h-[420px] w-full overflow-hidden">
                    <DubaiInteractiveMap
                      items={[property]}
                      hoveredId={property.id}
                      selectedId={property.id}
                      onHover={() => {}}
                      onSelect={() => {}}
                    />
                  </div>
                </section>
              </div>

              {/* STICKY PRIVATE ADVISOR & SMART WHATSAPP BOOKING CARD */}
              <aside className="space-y-6 lg:col-span-4 lg:sticky lg:top-28">
                <div
                  id="book"
                  className="scroll-mt-28 rounded-2xl border border-bronze/30 bg-espresso p-6 md:p-7 text-travertine shadow-[0_28px_70px_-28px_rgba(22,20,18,0.6)]"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-travertine/12 pb-4">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-bronze-light">
                        {isArabic ? "مستشارك في دبي" : "DUBAI PRIVATE ADVISOR"}
                      </p>
                      <h3 className="font-editorial mt-1 text-2xl text-travertine">
                        {t.property.inquireTitle}
                      </h3>
                    </div>
                  </div>

                  {/* Viewing Mode Toggle: In-Person vs Video Call */}
                  <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-espresso-soft p-1">
                    <button
                      type="button"
                      onClick={() => setViewingMode("in-person")}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition cursor-pointer ${
                        viewingMode === "in-person"
                          ? "bg-bronze text-travertine"
                          : "text-travertine/65 hover:text-travertine"
                      }`}
                    >
                      <ArchCalendarIcon className="h-3.5 w-3.5" />
                      <span>{isArabic ? "معاينة حضورية" : "In-Person"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewingMode("video")}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition cursor-pointer ${
                        viewingMode === "video"
                          ? "bg-bronze text-travertine"
                          : "text-travertine/65 hover:text-travertine"
                      }`}
                    >
                      <ArchVideoCallIcon className="h-3.5 w-3.5" />
                      <span>{isArabic ? "مكالمة فيديو" : "Video Call"}</span>
                    </button>
                  </div>

                  {/* Direct Smart WhatsApp CTA */}
                  <a
                    href={buildWhatsAppHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-bronze-light/60 bg-bronze/20 px-5 py-3 text-xs font-semibold text-sand transition hover:bg-bronze hover:text-travertine"
                  >
                    <ArchWhatsAppIcon className="h-4 w-4" />
                    <span>
                      {isArabic
                        ? "تواصل فوري عبر واتساب"
                        : "Instant WhatsApp Concierge"}
                    </span>
                  </a>

                  <div className="my-5 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-travertine/35">
                    <span className="h-px flex-1 bg-travertine/12" />
                    <span>{isArabic ? "أو احجز موعداً" : "OR SCHEDULE"}</span>
                    <span className="h-px flex-1 bg-travertine/12" />
                  </div>

                  {submitted ? (
                    <div className="flex items-start gap-3 rounded-xl border border-bronze/40 bg-bronze/15 p-4 text-sm text-sand">
                      <ArchCheckIcon className="h-5 w-5 text-bronze-light shrink-0 mt-0.5" />
                      <span>{t.property.formSuccess}</span>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="grid gap-3">
                      <input
                        type="text"
                        required
                        placeholder={t.property.formName}
                        className="w-full rounded-xl border border-travertine/15 bg-espresso-soft px-4 py-3 text-sm text-travertine placeholder:text-travertine/40 focus:border-bronze focus:outline-none"
                      />
                      <input
                        type="tel"
                        required
                        placeholder={t.property.formPhone}
                        className="w-full rounded-xl border border-travertine/15 bg-espresso-soft px-4 py-3 text-sm text-travertine placeholder:text-travertine/40 focus:border-bronze focus:outline-none"
                      />
                      <input
                        type="date"
                        className="w-full rounded-xl border border-travertine/15 bg-espresso-soft px-4 py-3 text-sm text-travertine focus:border-bronze focus:outline-none"
                      />

                      {/* Preferred Time Slot Pills */}
                      <div className="grid grid-cols-3 gap-2">
                        {timeSlots.map((slot) => (
                          <button
                            key={slot.value}
                            type="button"
                            onClick={() => setTimeSlot(slot.value)}
                            className={`rounded-lg border py-2 text-xs font-medium transition cursor-pointer ${
                              timeSlot === slot.value
                                ? "border-bronze bg-bronze/25 text-sand"
                                : "border-travertine/15 bg-espresso-soft text-travertine/60 hover:border-travertine/35"
                            }`}
                          >
                            {isArabic ? slot.ar : slot.en}
                          </button>
                        ))}
                      </div>

                      <button
                        type="submit"
                        className="mt-1 rounded-full bg-travertine px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-espresso transition hover:bg-bronze hover:text-travertine cursor-pointer"
                      >
                        {t.property.formSubmit}
                      </button>
                    </form>
                  )}
                </div>
              </aside>
            </div>

            {/* ================================================================
                SIMILAR DUBAI RESIDENCES STRIP
                ================================================================ */}
            <section className="mt-24 border-t border-espresso/12 pt-14">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">
                    {isArabic ? "استكشف المزيد في دبي" : "CONTINUE EXPLORING"}
                  </p>
                  <h2 className="font-editorial mt-2 text-3xl sm:text-4xl text-espresso">
                    {isArabic ? "مساكن مشابهة مختارة" : "Similar Dubai Residences"}
                  </h2>
                </div>
                <Link
                  href="/properties"
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-espresso underline underline-offset-4 transition hover:text-bronze"
                >
                  {isArabic ? "عرض كامل المجموعة" : "View Full Collection"}
                </Link>
              </div>

              <div className="grid gap-7 md:grid-cols-3">
                {similarProperties.map((item) => (
                  <ArtisticPropertyCard key={item.id} property={item} />
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <CompareTray />
      <Footer />
    </div>
  );
}
