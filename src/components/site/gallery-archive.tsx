"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "@/lib/db/schema";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type GalleryItem = Pick<
  GalleryImage,
  "id" | "src" | "altBn" | "altEn" | "captionBn" | "captionEn" | "credit" | "creditUrl" | "category" | "isPlaceholder" | "width" | "height"
>;

const categoryOrder = ["ALL", "PORTRAIT", "EVENTS", "PUBLICATIONS", "PERSONAL"] as const;

export function GalleryArchive({ images, locale }: { images: GalleryItem[]; locale: Locale }) {
  const dict = getDictionary(locale);
  const [filter, setFilter] = useState<(typeof categoryOrder)[number]>("ALL");
  const [active, setActive] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const filtered = useMemo(
    () => (filter === "ALL" ? images : images.filter((image) => image.category === filter)),
    [filter, images],
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: images.length };
    for (const image of images) map[image.category] = (map[image.category] ?? 0) + 1;
    return map;
  }, [images]);

  useEffect(() => {
    if (active === null) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive((current) => (current === null ? null : (current + 1) % filtered.length));
      if (event.key === "ArrowLeft")
        setActive((current) => (current === null ? null : (current - 1 + filtered.length) % filtered.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [active, filtered.length]);

  const current = active !== null ? filtered[active] : null;
  const alt = (image: GalleryItem) => (locale === "bn" ? image.altBn : image.altEn);
  const caption = (image: GalleryItem) => (locale === "bn" ? image.captionBn : image.captionEn);
  const labelFor = (key: string) => {
    if (key === "ALL") return dict.gallery.all;
    const map: Record<string, string> = {
      PORTRAIT: dict.gallery.portrait,
      EVENTS: dict.gallery.events,
      PUBLICATIONS: dict.gallery.publications,
      PERSONAL: dict.gallery.personal,
    };
    return map[key] ?? key;
  };

  return (
    <div>
      <div className="flex flex-wrap gap-x-6 gap-y-3 border-y border-line py-4">
        {categoryOrder
          .filter((key) => key === "ALL" || counts[key])
          .map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={cn(
                "font-ui text-[0.74rem] tracking-[0.03em] transition-colors",
                filter === key ? "text-burgundy" : "text-muted hover:text-ink",
              )}
              aria-pressed={filter === key}
            >
              {labelFor(key)}
              <span className="ml-1.5 text-[0.62rem] text-muted">
                {locale === "bn"
                  ? (counts[key] ?? 0).toLocaleString("bn-BD")
                  : (counts[key] ?? 0)}
              </span>
            </button>
          ))}
      </div>

      <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((image, index) => {
          const portrait = image.height > image.width;
          return (
            <article key={image.id} className="group">
              <button
                type="button"
                onClick={() => setActive(index)}
                className="block w-full text-left"
                aria-label={`${dict.gallery.title}: ${caption(image) || alt(image)}`}
              >
                <div
                  className={cn(
                    "relative overflow-hidden bg-paper-3",
                    portrait ? "aspect-[4/5]" : "aspect-[4/3]",
                  )}
                >
                  <Image
                    src={image.src}
                    alt={alt(image)}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-[1400ms] ease-editorial group-hover:scale-[1.03]"
                    priority={index < 3}
                  />
                  {image.isPlaceholder ? (
                    <span className="absolute left-3 top-3 bg-paper/90 px-2 py-1 font-ui text-[0.55rem] uppercase tracking-[0.12em] text-burgundy backdrop-blur">
                      {dict.gallery.placeholder}
                    </span>
                  ) : null}
                </div>
              </button>
              <div className="mt-3 flex items-start justify-between gap-4">
                <div>
                  <p className="font-heading text-[0.98rem] leading-snug text-ink">{caption(image)}</p>
                  {image.credit ? (
                    image.creditUrl ? (
                      <a
                        href={image.creditUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block font-ui text-[0.6rem] leading-relaxed text-muted hover:text-ink"
                      >
                        {image.credit}
                      </a>
                    ) : (
                      <p className="mt-1 font-ui text-[0.6rem] text-muted">{image.credit}</p>
                    )
                  ) : null}
                </div>
                <span className="shrink-0 pt-1 font-ui text-[0.6rem] tracking-[0.12em] text-muted">
                  {locale === "bn"
                    ? (index + 1).toLocaleString("bn-BD").padStart(2, "০")
                    : String(index + 1).padStart(2, "0")}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {active !== null && current ? (
        <div
          className="fixed inset-0 z-[80] flex flex-col bg-[#0d0d0b]/96 text-[#f3ecdc]"
          role="dialog"
          aria-modal="true"
          aria-label={caption(current) || alt(current)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setActive(null);
          }}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
            <p className="font-ui text-[0.65rem] uppercase tracking-[0.16em] text-white/60">
              {locale === "bn"
                ? `${(active + 1).toLocaleString("bn-BD")} / ${filtered.length.toLocaleString("bn-BD")}`
                : `${active + 1} / ${filtered.length}`}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setActive(null)}
              aria-label={dict.gallery.close}
              className="inline-flex h-10 w-10 items-center justify-center text-white/80 transition-colors hover:text-white"
            >
              <X className="h-5 w-5" strokeWidth={1.4} />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-10">
            <button
              type="button"
              onClick={() => setActive((active - 1 + filtered.length) % filtered.length)}
              aria-label={dict.gallery.prev}
              className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/20 text-white/80 transition-colors hover:border-white/60 hover:text-white sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <Image
              src={current.src}
              alt={alt(current)}
              width={current.width}
              height={current.height}
              sizes="90vw"
              className="max-h-[72vh] w-auto max-w-full object-contain"
              priority
            />
            <button
              type="button"
              onClick={() => setActive((active + 1) % filtered.length)}
              aria-label={dict.gallery.next}
              className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/20 text-white/80 transition-colors hover:border-white/60 hover:text-white sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <div className="border-t border-white/10 px-4 py-4 text-center sm:px-6">
            <p className="font-heading text-[1.05rem] text-white">{caption(current)}</p>
            {current.credit ? (
              current.creditUrl ? (
                <a
                  href={current.creditUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block font-ui text-[0.65rem] text-white/50 hover:text-white/80"
                >
                  {current.credit}
                </a>
              ) : (
                <p className="mt-1 font-ui text-[0.65rem] text-white/50">{current.credit}</p>
              )
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
