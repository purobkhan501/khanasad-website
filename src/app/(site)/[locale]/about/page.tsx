import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale, getDictionary } from "@/lib/i18n";
import {
  getProfile,
  getSiteSettings,
  getGalleryImages,
  getPublishedCount,
  getCategoryIndex,
  getBooks,
  getSocialLinks,
} from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";
import { absoluteUrl, formatNumber, toBnDigits } from "@/lib/utils";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { Reveal } from "@/components/site/reveal";
import { Seal } from "@/components/site/seal";
import { SocialIcon } from "@/components/site/social-icon";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "bn";
  const dict = getDictionary(locale);
  const [profile, settings] = await Promise.all([getProfile(), getSiteSettings()]);
  const intro = (locale === "bn" ? profile.introBn : profile.introEn) ?? settings.seoDescriptionBn ?? "";
  return buildMetadata({
    locale,
    path: "/about",
    title: dict.meta.about,
    description: intro.slice(0, 300),
    siteName: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    image: profile.portraitImage ?? settings.ogImage,
  });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const dict = getDictionary(locale);

  const [profile, settings, gallery, publishedCount, categories, books, socials] = await Promise.all([
    getProfile(),
    getSiteSettings(),
    getGalleryImages(),
    getPublishedCount(locale),
    getCategoryIndex(locale),
    getBooks(),
    getSocialLinks(),
  ]);

  const name = locale === "bn" ? profile.nameBn : profile.nameEn;
  const identity = locale === "bn" ? profile.identityBn : profile.identityEn;
  const intro = locale === "bn" ? profile.introBn : profile.introEn;
  const bio = locale === "bn" ? profile.bioBn : profile.bioEn;
  const location = locale === "bn" ? profile.locationBn : profile.locationEn;
  const portraitCaption = locale === "bn" ? profile.portraitCaptionBn : profile.portraitCaptionEn;
  const portrait = profile.portraitImage || "/images/portrait-placeholder.webp";

  const sections = [
    {
      key: "journey",
      label: dict.about.journey,
      text: locale === "bn" ? profile.journeyBn : profile.journeyEn,
    },
    {
      key: "philosophy",
      label: dict.about.philosophy,
      text: locale === "bn" ? profile.philosophyBn : profile.philosophyEn,
    },
    {
      key: "background",
      label: dict.about.background,
      text: locale === "bn" ? profile.backgroundBn : profile.backgroundEn,
    },
    {
      key: "publications",
      label: dict.about.publications,
      text: locale === "bn" ? profile.publicationsBn : profile.publicationsEn,
    },
  ];

  const presentSections = sections.filter((section) => section.text?.trim());
  const pendingSections = sections.filter((section) => !section.text?.trim());
  const num = (value: number) => (locale === "bn" ? toBnDigits(value) : String(value));
  const relatedImages = gallery.slice(0, 3);
  const siteName = locale === "bn" ? settings.siteNameBn : settings.siteNameEn;

  const archiveLinks = [
    {
      href: `/${locale}/writings`,
      label: dict.nav.writings,
      note:
        locale === "bn"
          ? `${formatNumber(publishedCount, locale)} টি প্রকাশিত লেখা`
          : `${publishedCount} published piece${publishedCount === 1 ? "" : "s"}`,
    },
    {
      href: `/${locale}/books`,
      label: dict.nav.books,
      note:
        books.length > 0
          ? locale === "bn"
            ? `${formatNumber(books.length, locale)} টি বই`
            : `${books.length} book${books.length === 1 ? "" : "s"}`
          : dict.about.verification,
    },
    {
      href: `/${locale}/gallery`,
      label: dict.nav.gallery,
      note:
        locale === "bn"
          ? `${formatNumber(gallery.length, locale)} টি আলোকচিত্র`
          : `${gallery.length} photograph${gallery.length === 1 ? "" : "s"}`,
    },
  ];

  const paragraphs = (text: string | null | undefined) =>
    (text ?? "")
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean);

  return (
    <>
      <div className="border-b border-line bg-paper-2/30">
        <div className="container-page py-5">
          <Breadcrumbs
            label={locale === "bn" ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            items={[
              { href: `/${locale}`, label: dict.nav.home },
              { label: dict.about.title },
            ]}
          />
        </div>
      </div>

      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[36%] bg-paper-2/40 lg:block" />
        <div className="container-page relative grid gap-12 pb-16 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-12 lg:pb-24 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">
              {num(1)} <span className="mx-2 text-line">/</span> {dict.about.kicker}
            </p>
            <h1 className="mt-5 font-heading text-display-lg font-normal text-ink">{dict.about.title}</h1>
            {intro ? (
              <p className="mt-8 max-w-2xl font-heading text-[clamp(1.3rem,2.2vw,1.8rem)] leading-[1.55] text-ink">
                {intro}
              </p>
            ) : null}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5 font-ui text-[0.68rem] uppercase tracking-[0.14em] text-muted">
              <span>{identity}</span>
              {location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {location}
                </span>
              ) : null}
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href={`/${locale}/writings`} className="btn">
                {dict.hero.ctaRead} <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <Link href={`/${locale}/contact`} className="btn btn-outline">
                {dict.nav.contact}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <Reveal>
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden border border-line bg-paper-3">
                  <Image
                    src={portrait}
                    alt={portraitCaption || name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 32vw"
                    className="object-cover"
                  />
                  {!profile.portraitImage ? (
                    <span className="absolute left-3 top-3 border border-line bg-paper/90 px-2 py-1 font-ui text-[0.58rem] uppercase tracking-[0.12em] text-burgundy backdrop-blur">
                      {dict.about.verification}
                    </span>
                  ) : null}
                </div>
                <figcaption className="mt-3 flex items-start justify-between gap-4 border-t border-line pt-3">
                  <span className="font-ui text-[0.65rem] leading-relaxed text-muted">{portraitCaption}</span>
                  <Seal className="h-7 w-7 shrink-0 text-burgundy/60" />
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad border-b border-line">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-3">
            <p className="eyebrow">{dict.about.intro}</p>
            <p className="mt-5 max-w-xs font-heading text-[1.3rem] leading-snug text-ink-soft">
              {locale === "bn"
                ? "একজন লেখকের সঙ্গে পরিচয়ের সবচেয়ে বিশ্বস্ত পথ তাঁর নিজের লেখা।"
                : "The most reliable way to meet a writer is through their own writing."}
            </p>
            <div className="mt-8 hidden border-t border-line pt-5 lg:block">
              <p className="font-ui text-[0.62rem] uppercase tracking-[0.16em] text-muted">{name}</p>
              <p className="mt-1 font-ui text-[0.62rem] text-muted">{identity}</p>
            </div>
          </aside>

          <div className="lg:col-span-8 lg:col-start-5">
            <div className="space-y-6">
              {paragraphs(bio).map((paragraph, index) => (
                <p
                  key={index}
                  className="text-[1.06rem] leading-[1.95] text-ink-soft first:text-ink"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {presentSections.length ? (
              <div className="mt-14 space-y-12">
                {presentSections.map((section, index) => (
                  <section key={section.key} id={section.key} className="scroll-mt-28 border-t border-line pt-8">
                    <div className="flex items-baseline justify-between gap-6">
                      <h2 className="font-heading text-[1.65rem] leading-tight text-ink sm:text-[1.9rem]">
                        {section.label}
                      </h2>
                      <span className="font-ui text-[0.62rem] tracking-[0.14em] text-muted">
                        {num(index + 2)}
                      </span>
                    </div>
                    <div className="mt-5 space-y-5">
                      {paragraphs(section.text).map((paragraph, i) => (
                        <p key={i} className="text-[1.02rem] leading-[1.95] text-ink-soft">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : null}

            {pendingSections.length ? (
              <div className="mt-14 border border-line bg-paper-2/40 p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <Seal className="h-9 w-9 shrink-0 text-burgundy/60" />
                  <div>
                    <p className="eyebrow">{dict.about.verification}</p>
                    <p className="mt-3 max-w-xl text-[0.95rem] leading-[1.85] text-ink-soft">{dict.about.pending}</p>
                    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                      {pendingSections.map((section) => (
                        <li key={section.key} className="font-ui text-[0.66rem] uppercase tracking-[0.1em] text-muted">
                          <span aria-hidden="true" className="mr-1.5 text-line">
                            —
                          </span>
                          {section.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : null}

            <p className="mt-10 border-t border-line pt-6 text-[0.86rem] leading-[1.8] text-muted">
              {dict.about.note}
              {settings.contactEmail ? (
                <>
                  {" "}
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="text-burgundy underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy"
                  >
                    {settings.contactEmail}
                  </a>
                </>
              ) : (
                <>
                  {" "}
                  <Link
                    href={`/${locale}/contact`}
                    className="text-burgundy underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy"
                  >
                    {dict.nav.contact}
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad border-b border-line bg-paper-2/25">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-5 border-t border-line pt-5">
            <div>
              <p className="eyebrow">
                {num(3)} <span className="mx-2 text-line">/</span> {dict.footer.explore}
              </p>
              <h2 className="mt-3 font-heading text-display-sm font-normal text-ink">
                {locale === "bn" ? "এই সংগ্রহে" : "In this archive"}
              </h2>
            </div>
            <p className="max-w-sm text-[0.9rem] leading-relaxed text-muted">{dict.about.note}</p>
          </div>

          <div className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-3">
            {archiveLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group flex min-h-[10rem] flex-col justify-between bg-paper p-6 transition-colors hover:bg-paper-2/60 sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-heading text-[1.35rem] text-ink transition-colors group-hover:text-burgundy">
                    {link.label}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                </div>
                <p className="mt-6 font-ui text-[0.66rem] uppercase tracking-[0.1em] text-muted">{link.note}</p>
              </Link>
            ))}
          </div>

          {categories.length ? (
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="font-ui text-[0.6rem] uppercase tracking-[0.16em] text-muted">
                {dict.writings.categoryTitle}
              </span>
              {categories
                .filter((category) => category.count > 0)
                .map((category) => (
                  <Link
                    key={category.id}
                    href={`/${locale}/writings?category=${category.slug}`}
                    className="font-ui text-[0.7rem] text-ink-soft transition-colors hover:text-burgundy"
                  >
                    {category.name}
                    <span className="ml-1.5 text-[0.58rem] text-muted">{formatNumber(category.count, locale)}</span>
                  </Link>
                ))}
            </div>
          ) : null}
        </div>
      </section>

      {relatedImages.length ? (
        <section className="section-pad border-b border-line">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-5 border-t border-line pt-5">
              <div>
                <p className="eyebrow">
                  {num(4)} <span className="mx-2 text-line">/</span> {dict.about.photos}
                </p>
                <h2 className="mt-3 font-heading text-display-sm font-normal text-ink">{dict.nav.gallery}</h2>
              </div>
              <Link
                href={`/${locale}/gallery`}
                className="inline-flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-ink"
              >
                {dict.common.viewAll} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {relatedImages.map((image, index) => (
                <Reveal key={image.id} delay={index * 0.05}>
                  <Link href={`/${locale}/gallery`} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-paper-3">
                      <Image
                        src={image.src}
                        alt={locale === "bn" ? image.altBn : image.altEn}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition-transform duration-[1400ms] ease-editorial group-hover:scale-[1.03]"
                      />
                      {image.isPlaceholder ? (
                        <span className="absolute left-3 top-3 bg-paper/90 px-2 py-1 font-ui text-[0.55rem] uppercase tracking-[0.12em] text-burgundy">
                          {dict.gallery.placeholder}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-3 font-heading text-[0.98rem] text-ink-soft">
                      {locale === "bn" ? image.captionBn : image.captionEn}
                    </p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section-pad">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow">
              {num(5)} <span className="mx-2 text-line">/</span> {locale === "bn" ? "সংশোধন ও যোগাযোগ" : "Corrections & contact"}
            </p>
            <h2 className="mt-4 font-heading text-display-md font-normal text-ink">
              {locale === "bn" ? "তথ্য যোগ করুন, সংশোধন করুন" : "Add a record, correct a detail"}
            </h2>
            <p className="mt-5 max-w-xl text-[1rem] leading-[1.9] text-ink-soft">
              {locale === "bn"
                ? "লেখকের জীবনী, প্রকাশনা বা আলোকচিত্র সম্পর্কে যাচাইযোগ্য তথ্য থাকলে আমাদের লিখুন। প্রতিটি তথ্য উৎসসহ যাচাই করে তবেই প্রকাশ করা হবে।"
                : "If you hold verifiable information about the author's biography, publications or photographs, please write to us. Nothing is published until it has been checked against a source."}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={`/${locale}/contact`} className="btn">
                {dict.nav.contact} <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer me"
                  aria-label={social.label}
                  title={social.label}
                  className="inline-flex h-10 w-10 items-center justify-center border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
                >
                  <SocialIcon platform={social.platform} />
                </a>
              ))}
            </div>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <div className="border border-line bg-paper-2/40 p-6">
              <Seal className="h-10 w-10 text-burgundy/60" />
              <p className="mt-5 font-heading text-[1.3rem] leading-snug text-ink">{siteName}</p>
              <p className="mt-2 font-ui text-[0.64rem] uppercase tracking-[0.14em] text-muted">{identity}</p>
              <dl className="mt-6 space-y-3 border-t border-line pt-5 font-ui text-[0.68rem]">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted">{dict.writings.resultsLabel}</dt>
                  <dd className="text-ink-soft">{formatNumber(publishedCount, locale)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted">{dict.nav.gallery}</dt>
                  <dd className="text-ink-soft">{formatNumber(gallery.length, locale)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted">{dict.nav.books}</dt>
                  <dd className="text-ink-soft">{formatNumber(books.length, locale)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.nav.home, url: `/${locale}` },
            { name: dict.about.title, url: `/${locale}/about` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            name: `${dict.about.title} — ${name}`,
            url: absoluteUrl(`/${locale}/about`),
            mainEntity: {
              "@type": "Person",
              name,
              jobTitle: identity ?? undefined,
              description: intro ?? undefined,
            },
          },
        ]}
      />
    </>
  );
}
