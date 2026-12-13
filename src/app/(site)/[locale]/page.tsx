import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Facebook, Mail } from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale, getDictionary } from "@/lib/i18n";
import {
  getSiteSettings,
  getProfile,
  getFeaturedArticle,
  listArticles,
  getCategoryIndex,
  getGalleryImages,
  getBooks,
  getSocialLinks,
} from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { formatNumber, toBnDigits } from "@/lib/utils";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { ArticleCard } from "@/components/site/article-card";
import { EmptyState } from "@/components/site/empty-state";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { Seal } from "@/components/site/seal";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "bn";
  const settings = await getSiteSettings();
  const title = (locale === "bn" ? settings.seoTitleBn : settings.seoTitleEn) || settings.siteNameEn;
  const description = (locale === "bn" ? settings.seoDescriptionBn : settings.seoDescriptionEn) || "";
  return buildMetadata({
    locale,
    path: "/",
    title,
    description,
    siteName: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    image: settings.ogImage,
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const dict = getDictionary(locale);

  const [settings, profile, featured, latestResult, categories, gallery, books, socials] = await Promise.all([
    getSiteSettings(),
    getProfile(),
    getFeaturedArticle(locale),
    listArticles({ locale, perPage: 6 }),
    getCategoryIndex(locale),
    getGalleryImages(),
    getBooks(),
    getSocialLinks(),
  ]);

  const latest = latestResult.items.filter((item) => item.id !== featured?.id).slice(0, 3);
  const name = locale === "bn" ? settings.siteNameBn : settings.siteNameEn;
  const tagline = locale === "bn" ? settings.taglineBn : settings.taglineEn;
  const intro = locale === "bn" ? settings.heroIntroBn : settings.heroIntroEn;
  const statement = locale === "bn" ? settings.statementBn : settings.statementEn;
  const statementBy = locale === "bn" ? settings.statementAttributionBn : settings.statementAttributionEn;
  const bio = locale === "bn" ? profile.introBn : profile.introEn;
  const portrait = profile.portraitImage || "/images/portrait-placeholder.webp";
  const portraitCaption = locale === "bn" ? profile.portraitCaptionBn : profile.portraitCaptionEn;
  const interestCategories = categories.filter((category) => !["sampadokiyo", "onnanno"].includes(category.slug));
  const facebook = socials.find((social) => social.platform.toLowerCase().includes("facebook"));
  const newsletterTitle = locale === "bn" ? settings.newsletterTitleBn : settings.newsletterTitleEn;
  const newsletterText = locale === "bn" ? settings.newsletterTextBn : settings.newsletterTextEn;
  const featuredCount = featured?.readingMinutes ?? 0;
  const heroImages = gallery.slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] bg-paper-2/50 lg:block" />
        <div className="container-page relative grid gap-12 pb-14 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-10 lg:pb-20 lg:pt-16">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                <p className="eyebrow">{dict.hero.edition}</p>
                <p className="eyebrow hidden sm:block">
                  {locale === "bn" ? `সংখ্যা ০১ · ${toBnDigits(2026)}` : "Edition 01 · 2026"}
                </p>
              </div>

              <p className="mt-10 font-ui text-[0.72rem] tracking-[0.12em] text-olive sm:mt-14 sm:text-[0.78rem]">
                {tagline}
              </p>
              <h1 className="mt-4 font-heading font-normal leading-[1.1] text-ink">
                <span className="block text-[clamp(2.9rem,7.1vw,6.9rem)]">
                  {locale === "bn" ? "আজিজুর রহমান" : "Azizur Rahman"}
                </span>
                <span
                  className={`mt-1 block text-[clamp(2.9rem,7.1vw,6.9rem)] ${
                    locale === "en" ? "italic text-burgundy" : ""
                  }`}
                >
                  {locale === "bn" ? "খান আসাদ" : "Khan Asad"}
                </span>
              </h1>

              <div className="mt-8 grid gap-8 border-t border-line pt-7 sm:grid-cols-[1fr_auto] sm:items-start">
                <p className="max-w-xl text-[1rem] leading-[1.9] text-ink-soft sm:text-[1.05rem]">{intro}</p>
                <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-5">
                  <span className="font-ui text-[0.6rem] uppercase tracking-[0.16em] text-muted">
                    {locale === "bn" ? "প্রথম সংস্করণ" : "First edition"}
                  </span>
                  <span className="hidden h-10 w-px bg-line sm:block" />
                  <span className="font-heading text-[2.4rem] leading-none text-burgundy/80 sm:text-[2.8rem]">
                    {locale === "bn" ? "০১" : "01"}
                  </span>
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href={`/${locale}/writings`} className="btn">
                  {dict.hero.ctaRead} <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
                <Link href={`/${locale}/about`} className="btn btn-outline">
                  {dict.hero.ctaAbout}
                </Link>
              </div>
            </div>

            <div className="mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-5">
              <div className="flex items-center gap-4">
                {facebook ? (
                  <a
                    href={facebook.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="inline-flex items-center gap-2 font-ui text-[0.7rem] text-ink-soft transition-colors hover:text-ink"
                  >
                    <Facebook className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Facebook
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ) : null}
                <span className="hidden h-3 w-px bg-line sm:block" />
                <a
                  href={`/${locale}/writings`}
                  className="font-ui text-[0.7rem] text-ink-soft transition-colors hover:text-ink"
                >
                  {locale === "bn" ? "নীরব পাঠ শুরু করুন" : "Begin a quiet read"}
                </a>
              </div>
              <p className="font-ui text-[0.58rem] uppercase tracking-[0.18em] text-muted">
                {dict.hero.scroll} ↓
              </p>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <Reveal delay={0.1} y={24}>
              <div className="relative mx-auto max-w-sm lg:mr-0 lg:mt-8 lg:max-w-none">
                <span className="absolute -left-10 top-10 hidden font-ui text-[0.58rem] uppercase tracking-[0.25em] text-muted [writing-mode:vertical-rl] lg:block">
                  {locale === "bn" ? "প্রতিকৃতি · ০১" : "Portrait · 01"}
                </span>
                <div className="relative aspect-[4/5] overflow-hidden border border-line bg-paper-3 shadow-[0_28px_70px_-45px_rgba(27,26,22,0.55)]">
                  <Image
                    src={portrait}
                    alt={portraitCaption || name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 36vw"
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 flex items-start justify-between gap-4 border-t border-line pt-3">
                  <p className="font-ui text-[0.62rem] leading-relaxed text-muted">{portraitCaption}</p>
                  <Seal className="h-7 w-7 shrink-0 text-burgundy/60" />
                </div>
                <div className="absolute -bottom-5 -right-3 hidden border border-line bg-paper px-4 py-3 shadow-sm sm:block">
                  <p className="font-ui text-[0.54rem] uppercase tracking-[0.18em] text-muted">
                    {locale === "bn" ? "সাহিত্য সংগ্রহ" : "Literary archive"}
                  </p>
                  <p className="mt-1 font-heading text-[1.4rem] text-ink">
                    {locale === "bn" ? "প্রথম খণ্ড" : "Volume I"}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="container-page border-t border-line">
          <div className="flex items-center gap-5 overflow-x-auto py-3.5">
            <span className="shrink-0 font-ui text-[0.55rem] uppercase tracking-[0.2em] text-muted">
              {locale === "bn" ? "বিষয়" : "Subjects"}
            </span>
            {interestCategories.map((category) => (
              <Link
                key={category.id}
                href={`/${locale}/writings?category=${category.slug}`}
                className="shrink-0 font-ui text-[0.68rem] text-ink-soft transition-colors hover:text-burgundy"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-paper-2/40">
        <div className="container-page grid gap-8 py-14 sm:py-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-2">
            <p className="eyebrow">
              ০১ <span className="mx-2 text-line">/</span> {locale === "bn" ? "ভূমিকা" : "Preface"}
            </p>
          </div>
          <Reveal className="relative lg:col-span-9">
            <blockquote className="relative border-l border-burgundy/50 pl-6 sm:pl-10">
              <span
                aria-hidden="true"
                className="absolute -left-1 -top-6 font-display text-[5rem] leading-none text-burgundy/20"
              >
                “
              </span>
              <p className="max-w-4xl font-heading text-[clamp(1.45rem,2.9vw,2.35rem)] leading-[1.45] text-ink">
                {statement}
              </p>
              <footer className="mt-5 font-ui text-[0.68rem] tracking-[0.06em] text-muted">{statementBy}</footer>
            </blockquote>
          </Reveal>
        </div>
      </section>

      <section className="section-pad border-b border-line">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              index="০২"
              kicker={dict.home.featured}
              title={locale === "bn" ? "এই সংখ্যা থেকে" : "From this edition"}
              href={`/${locale}/writings`}
              linkLabel={dict.common.viewAll}
            />
          </Reveal>
          <Reveal delay={0.05} className="mt-10 sm:mt-14">
            {featured ? (
              <ArticleCard article={featured} locale={locale} variant="feature" priority />
            ) : (
              <EmptyState
                title={locale === "bn" ? "লেখার সংগ্রহ তৈরি হচ্ছে" : "The archive is being prepared"}
                text={dict.writings.archiveNote}
              />
            )}
          </Reveal>
          {featured ? (
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-line pt-4">
              <span className="font-ui text-[0.62rem] uppercase tracking-[0.14em] text-muted">
                {locale === "bn" ? "পাঠের সময়" : "Reading time"} ·{" "}
                {formatNumber(featuredCount, locale)} {dict.common.minRead}
              </span>
              <span className="h-3 w-px bg-line" />
              <span className="font-ui text-[0.62rem] uppercase tracking-[0.14em] text-muted">
                {locale === "bn" ? "সম্পাদিত সংস্করণ" : "Edited edition"}
              </span>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section-pad border-b border-line bg-paper-2/25">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              index="০৩"
              kicker={dict.home.latestKicker}
              title={dict.home.latest}
              href={`/${locale}/writings`}
              linkLabel={dict.common.viewAll}
            />
          </Reveal>
          {latest.length ? (
            <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 sm:mt-14">
              {latest.map((article, index) => (
                <Reveal key={article.id} delay={index * 0.06}>
                  <ArticleCard article={article} locale={locale} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState title={dict.common.noResults} text={dict.writings.archiveNote} />
            </div>
          )}
        </div>
      </section>

      <section className="section-pad border-b border-line">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionHeading
                index="০৪"
                kicker={dict.home.interestsKicker}
                title={dict.home.interests}
                className="border-t-0 pt-0"
              />
              <p className="mt-6 max-w-sm text-[0.94rem] leading-[1.9] text-ink-soft">
                {locale === "bn"
                  ? "প্রতিটি বিভাগ একটি প্রশ্নের দিকে খোলা দরজা। নির্বাচিত লেখা, নোট ও পাঠ-অভিজ্ঞতা এখানে বিষয় অনুসারে সাজানো থাকবে।"
                  : "Each category is a door onto a question. Selected essays, notes and reading experiences will be arranged here by subject."}
              </p>
              <Link
                href={`/${locale}/writings`}
                className="mt-8 inline-flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.14em] text-ink-soft hover:text-burgundy"
              >
                {dict.writings.title} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <div className="border-t border-line">
              {interestCategories.map((category, index) => (
                <Reveal key={category.id} delay={index * 0.03}>
                  <Link
                    href={`/${locale}/writings?category=${category.slug}`}
                    className="group grid grid-cols-[2rem_1fr_auto] items-baseline gap-4 border-b border-line py-5 sm:grid-cols-[3rem_1fr_auto] sm:gap-6 sm:py-6"
                  >
                    <span className="font-ui text-[0.6rem] tracking-[0.12em] text-muted">
                      {locale === "bn" ? toBnDigits(String(index + 1).padStart(2, "0")) : String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block font-heading text-[1.2rem] leading-snug text-ink transition-colors group-hover:text-burgundy sm:text-[1.35rem]">
                        {category.name}
                      </span>
                      {category.description ? (
                        <span className="mt-1 hidden max-w-md text-[0.82rem] leading-relaxed text-muted sm:block">
                          {category.description}
                        </span>
                      ) : null}
                    </span>
                    <span className="flex items-center gap-3 font-ui text-[0.62rem] text-muted">
                      {category.count > 0 ? formatNumber(category.count, locale) : "—"}
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#20241b] text-[#f1eadb]">
        <Image
          src="/images/paper.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-[0.12]"
          aria-hidden="true"
        />
        <div className="container-page relative grid gap-10 py-16 lg:grid-cols-12 lg:gap-14 lg:py-24">
          <div className="lg:col-span-6">
            <p className="eyebrow text-[#a9b395]">
              ০৫ <span className="mx-2 text-white/25">/</span> {dict.home.bioKicker}
            </p>
            <h2 className="mt-5 font-heading text-display-md font-normal text-[#f4eee1]">
              {locale === "bn" ? "লেখকের পরিচিতি" : "About the author"}
            </h2>
            <p className="mt-6 max-w-xl text-[1rem] leading-[1.95] text-[#cfc7b7]">{bio}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={`/${locale}/about`}
                className="inline-flex items-center gap-2 border border-[#f1eadb]/40 px-5 py-3 font-ui text-[0.7rem] uppercase tracking-[0.14em] text-[#f1eadb] transition-colors hover:bg-[#f1eadb] hover:text-[#20241b]"
              >
                {dict.nav.about} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/${locale}/contact`}
                className="font-ui text-[0.7rem] text-[#cfc7b7] underline decoration-white/20 underline-offset-4 transition-colors hover:text-white"
              >
                {dict.nav.contact}
              </Link>
            </div>
          </div>
          <div className="relative flex items-center justify-center lg:col-span-6">
            <div className="relative flex aspect-square w-full max-w-md items-center justify-center border border-[#f1eadb]/15">
              <span
                aria-hidden="true"
                className="select-none font-heading text-[clamp(10rem,24vw,20rem)] leading-none text-[#f1eadb]/[0.08]"
              >
                {locale === "bn" ? "আ" : "A"}
              </span>
              <div className="absolute inset-x-6 bottom-6 border-t border-[#f1eadb]/20 pt-4">
                <p className="font-ui text-[0.58rem] uppercase tracking-[0.2em] text-[#a9b395]">
                  {locale === "bn" ? "শব্দ · স্মৃতি · সময়" : "Word · Memory · Time"}
                </p>
              </div>
              <Seal className="absolute right-5 top-5 h-10 w-10 text-[#a9b395]/70" />
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-b border-line">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              index="০৬"
              kicker={dict.home.booksKicker}
              title={dict.home.books}
              href={`/${locale}/books`}
              linkLabel={dict.common.viewAll}
            />
          </Reveal>
          {books.length ? (
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {books.slice(0, 3).map((book) => (
                <Link key={book.id} href={`/${locale}/books`} className="group">
                  <div className="relative aspect-[2/3] overflow-hidden border border-line bg-paper-3">
                    {book.coverImage ? (
                      <Image
                        src={book.coverImage}
                        alt={locale === "bn" ? book.titleBn : book.titleEn}
                        fill
                        sizes="(max-width: 1024px) 50vw, 30vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Seal className="h-12 w-12 text-burgundy/40" />
                      </div>
                    )}
                  </div>
                  <h3 className="mt-4 font-heading text-[1.3rem] text-ink">
                    {locale === "bn" ? book.titleBn : book.titleEn}
                  </h3>
                  <p className="mt-1 font-ui text-[0.68rem] text-muted">
                    {[locale === "bn" ? book.publisherBn : book.publisherEn, book.year].filter(Boolean).join(" · ")}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <Reveal className="mt-10">
              <EmptyState
                title={dict.books.emptyTitle}
                text={dict.books.emptyText}
                action={
                  <Link href={`/${locale}/contact`} className="btn btn-outline">
                    {locale === "bn" ? "প্রকাশনার তথ্য জানান" : "Share publication details"}
                  </Link>
                }
              />
            </Reveal>
          )}
        </div>
      </section>

      <section className="section-pad border-b border-line bg-paper-2/25">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              index="০৭"
              kicker={dict.home.galleryKicker}
              title={dict.home.gallery}
              href={`/${locale}/gallery`}
              linkLabel={dict.common.viewAll}
            />
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-3 sm:gap-5">
            {heroImages.map((image, index) => (
              <Reveal key={image.id} delay={index * 0.05}>
                <Link href={`/${locale}/gallery`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-paper-3">
                    <Image
                      src={image.src}
                      alt={locale === "bn" ? image.altBn : image.altEn}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition-transform duration-[1200ms] ease-editorial group-hover:scale-[1.03]"
                    />
                    {image.isPlaceholder ? (
                      <span className="absolute left-3 top-3 bg-paper/90 px-2 py-1 font-ui text-[0.52rem] uppercase tracking-[0.12em] text-burgundy">
                        {dict.gallery.placeholder}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-3 font-heading text-[0.95rem] text-ink-soft">
                    {locale === "bn" ? image.captionBn : image.captionEn}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {settings.showNewsletter ? (
        <section id="newsletter" className="section-pad border-b border-line">
          <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="eyebrow">
                ০৮ <span className="mx-2 text-line">/</span> {dict.newsletter.kicker}
              </p>
              <h2 className="mt-5 font-heading text-display-md font-normal text-ink">
                {newsletterTitle || dict.newsletter.title}
              </h2>
              <p className="mt-5 max-w-md text-[0.98rem] leading-[1.9] text-ink-soft">
                {newsletterText || dict.newsletter.intro}
              </p>
              <div className="mt-8 flex items-center gap-3 text-muted">
                <Seal className="h-8 w-8 text-burgundy/60" />
                <span className="font-ui text-[0.6rem] uppercase tracking-[0.16em]">
                  {locale === "bn" ? "মাঝে মাঝে · কোনো তাড়া নেই" : "Occasional · no hurry"}
                </span>
              </div>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <div className="border border-line bg-paper-2/40 p-6 sm:p-8">
                <NewsletterForm locale={locale} />
                <div className="mt-8 flex items-center gap-3 border-t border-line pt-5">
                  <Mail className="h-4 w-4 text-muted" strokeWidth={1.4} />
                  <p className="font-ui text-[0.62rem] text-muted">{dict.newsletter.consent}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
