import type { Metadata } from "next";
import Link from "next/link";
import { Camera } from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale, getDictionary } from "@/lib/i18n";
import { getGalleryImages, getSiteSettings } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, JsonLd } from "@/lib/structured-data";
import { absoluteUrl, formatNumber, toBnDigits } from "@/lib/utils";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { GalleryArchive } from "@/components/site/gallery-archive";
import { Seal } from "@/components/site/seal";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "bn";
  const dict = getDictionary(locale);
  const settings = await getSiteSettings();
  return buildMetadata({
    locale,
    path: "/gallery",
    title: dict.meta.gallery,
    description: dict.gallery.intro,
    siteName: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    image: settings.ogImage,
  });
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const dict = getDictionary(locale);
  const images = await getGalleryImages();
  const placeholders = images.filter((image) => image.isPlaceholder).length;
  const num = (value: number) => (locale === "bn" ? toBnDigits(value) : String(value));

  return (
    <>
      <div className="border-b border-line bg-paper-2/30">
        <div className="container-page py-5">
          <Breadcrumbs
            label={locale === "bn" ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            items={[
              { href: `/${locale}`, label: dict.nav.home },
              { label: dict.gallery.title },
            ]}
          />
        </div>
      </div>

      <header className="border-b border-line">
        <div className="container-page grid gap-10 pb-12 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-12 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">
              {num(4)} <span className="mx-2 text-line">/</span> {dict.gallery.kicker}
            </p>
            <h1 className="mt-5 font-heading text-display-lg font-normal text-ink">{dict.gallery.title}</h1>
            <p className="mt-6 max-w-2xl text-[1.02rem] leading-[1.9] text-ink-soft">{dict.gallery.intro}</p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <div className="flex h-full flex-col justify-between border border-line bg-paper-2/40 p-6">
              <div className="flex items-start justify-between gap-4">
                <p className="eyebrow">{locale === "bn" ? "সংগ্রহের অবস্থা" : "Archive status"}</p>
                <Camera className="h-5 w-5 text-muted" strokeWidth={1.4} />
              </div>
              <div className="mt-8">
                <p className="font-heading text-[2.7rem] leading-none text-ink">
                  {locale === "bn" ? toBnDigits(String(images.length).padStart(2, "0")) : String(images.length).padStart(2, "0")}
                </p>
                <p className="mt-3 border-t border-line pt-4 text-[0.84rem] leading-relaxed text-muted">
                  {locale === "bn"
                    ? placeholders > 0
                      ? `${formatNumber(placeholders, locale)} টি নমুনা চিত্র; প্রামাণিক আলোকচিত্র ও অনুমতি সাপেক্ষে সংযোজিত হবে।`
                      : "প্রামাণিক আলোকচিত্র ও অনুমতি সাপেক্ষে সংযোজিত হবে।"
                    : placeholders > 0
                      ? `${placeholders} placeholder image${placeholders === 1 ? "" : "s"}; authentic photographs will be added with permission.`
                      : "Authentic photographs will be added with permission."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container-page py-12 sm:py-16">
        <div className="flex items-start gap-4 border border-line bg-paper-2/30 p-5 sm:p-6">
          <Seal className="h-9 w-9 shrink-0 text-burgundy/60" />
          <div>
            <p className="eyebrow">{dict.gallery.kicker}</p>
            <p className="mt-2 max-w-3xl text-[0.92rem] leading-[1.85] text-ink-soft">{dict.gallery.note}</p>
            <p className="mt-3 font-ui text-[0.64rem] text-muted">
              {locale === "bn" ? (
                <>
                  আলোকচিত্রের উৎস ও লাইসেন্স প্রতিটি ছবির নিচে উল্লেখ করা হয়েছে।{" "}
                  <Link
                    href={`/${locale}/contact`}
                    className="text-burgundy underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy"
                  >
                    সংশোধন বা অনুমতি জানাতে লিখুন
                  </Link>
                  ।
                </>
              ) : (
                <>
                  The source and licence of each photograph are noted beneath it.{" "}
                  <Link
                    href={`/${locale}/contact`}
                    className="text-burgundy underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy"
                  >
                    Write to us with a correction or permission
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
        </div>

        <div className="mt-10">
          {images.length ? (
            <GalleryArchive images={images} locale={locale} />
          ) : (
            <div className="border border-line bg-paper-2/30 p-10 text-center">
              <Seal className="mx-auto h-10 w-10 text-burgundy/50" />
              <p className="mt-5 font-heading text-[1.5rem] text-ink">{dict.books.emptyTitle}</p>
              <p className="mx-auto mt-3 max-w-xl text-[0.95rem] leading-[1.85] text-ink-soft">{dict.gallery.note}</p>
            </div>
          )}
        </div>
      </div>

      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.nav.home, url: `/${locale}` },
            { name: dict.gallery.title, url: `/${locale}/gallery` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ImageGallery",
            name: dict.gallery.title,
            description: dict.gallery.intro,
            image: images.map((image) => absoluteUrl(image.src)),
          },
        ]}
      />
    </>
  );
}
