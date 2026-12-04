"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Spatial360Icon,
  ArchCloseIcon,
  ArchChevronLeft,
  ArchChevronRight,
} from "../../components/ui/ArchitecturalIcons";
import { useLanguage } from "../../context/LanguageContext";

type PropertyGalleryProps = {
  title: string;
  images: string[];
  tourUrl: string;
};

export default function PropertyGallery({
  title,
  images,
  tourUrl,
}: PropertyGalleryProps) {
  const { t, isArabic } = useLanguage();
  const gallery = images.length ? images : [];
  const primaryImage = gallery[0];
  const sideImages = gallery.slice(1, 3);
  const supportIndex = gallery.length > 3 ? 3 : null;
  const supportImage = supportIndex !== null ? gallery[supportIndex] : null;
  const stripImages = gallery.slice(4);

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const openAt = (index: number) => {
    setActiveIndex(index);
    setIsOpen(true);
  };

  const goNext = () => {
    setActiveIndex((index) => (index + 1) % gallery.length);
  };

  const goPrev = () => {
    setActiveIndex((index) => (index - 1 + gallery.length) % gallery.length);
  };

  if (!gallery.length) {
    return null;
  }

  return (
    <section id="gallery" className="mt-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-editorial text-3xl font-normal text-espresso">
          {t.property.galleryTitle}
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={tourUrl}
            className={`inline-flex items-center gap-2 rounded-full bg-bronze px-6 py-2.5 text-xs font-semibold text-travertine shadow-[0_14px_30px_-12px_rgba(166,124,82,0.55)] transition-all duration-300 hover:bg-bronze-hover hover:-translate-y-0.5 ${
              isArabic ? "tracking-normal text-sm" : "tracking-[0.14em] uppercase"
            }`}
          >
            <Spatial360Icon className="h-4 w-4" />
            <span>{t.property.launch360}</span>
          </Link>

          <Link
            href="#book"
            className={`rounded-full border border-espresso/20 bg-alabaster px-5 py-2.5 text-xs font-medium text-espresso transition-colors hover:border-bronze hover:text-bronze ${
              isArabic ? "tracking-normal text-sm" : "tracking-[0.14em] uppercase"
            }`}
          >
            {t.property.bookViewing}
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        <div className="col-span-12 grid gap-4 lg:col-span-7">
          <button
            type="button"
            onClick={() => openAt(0)}
            className="group relative aspect-[16/11] overflow-hidden rounded-2xl border border-espresso/10 bg-sand cursor-pointer"
          >
            <Image
              src={primaryImage}
              alt={title}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover transition duration-700 group-hover:scale-105"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-espresso/40 via-transparent to-transparent" />
            <span className="absolute bottom-4 end-4 rounded-full bg-travertine/92 px-3.5 py-1 text-xs font-medium text-espresso backdrop-blur-md">
              {gallery.length} {t.property.photosCount}
            </span>
          </button>

          {supportImage ? (
            <button
              type="button"
              onClick={() => openAt(supportIndex ?? 0)}
              className="group relative aspect-[16/6] overflow-hidden rounded-2xl border border-espresso/10 bg-sand cursor-pointer"
            >
              <Image
                src={supportImage}
                alt={`${title} detail`}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-espresso/25 via-transparent to-transparent" />
            </button>
          ) : null}
        </div>

        <div className="col-span-12 grid gap-4 lg:col-span-5">
          {sideImages.map((src, index) => (
            <button
              type="button"
              key={`${src}-${index}`}
              onClick={() => openAt(index + 1)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-espresso/10 bg-sand cursor-pointer"
            >
              <Image
                src={src}
                alt={`${title} view ${index + 2}`}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-espresso/30 via-transparent to-transparent" />
            </button>
          ))}
        </div>
      </div>

      {stripImages.length > 0 && (
        <div className="mt-4 flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {stripImages.map((src, index) => (
            <button
              type="button"
              key={`${src}-strip-${index}`}
              onClick={() => openAt(index + 4)}
              className="group relative aspect-[5/4] w-40 shrink-0 overflow-hidden rounded-xl border border-espresso/10 bg-sand cursor-pointer"
            >
              <Image
                src={src}
                alt={`${title} gallery ${index + 5}`}
                fill
                sizes="160px"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/92 px-4 py-8 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative w-full max-w-6xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between text-travertine">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-bronze-light">
                  {t.property.galleryTitle}
                </p>
                <h3 className="font-editorial text-2xl font-normal">{title}</h3>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-2 rounded-full border border-travertine/25 px-4 py-2 text-xs font-medium text-travertine hover:border-bronze hover:text-bronze-light cursor-pointer"
              >
                <ArchCloseIcon className="h-4 w-4" />
                <span>{t.property.close}</span>
              </button>
            </div>

            <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-2xl border border-travertine/15 bg-espresso">
              <Image
                src={gallery[activeIndex]}
                alt={`${title} photograph ${activeIndex + 1}`}
                fill
                sizes="(max-width: 1200px) 100vw, 1200px"
                className="object-cover"
                priority
              />

              <button
                type="button"
                onClick={goPrev}
                aria-label={t.property.prev}
                className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-travertine/90 text-espresso shadow-lg transition hover:bg-bronze hover:text-travertine cursor-pointer"
              >
                <ArchChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={goNext}
                aria-label={t.property.next}
                className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-travertine/90 text-espresso shadow-lg transition hover:bg-bronze hover:text-travertine cursor-pointer"
              >
                <ArchChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {gallery.map((src, index) => (
                <button
                  key={`${src}-thumb-${index}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border transition cursor-pointer ${
                    index === activeIndex
                      ? "border-bronze ring-2 ring-bronze/50"
                      : "border-travertine/20 opacity-65 hover:opacity-100"
                  }`}
                >
                  <Image src={src} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
