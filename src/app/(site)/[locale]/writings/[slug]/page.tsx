import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, MessageSquare } from "lucide-react";
import { isLocale, getDictionary, type Locale } from "@/lib/i18n";
import {
  getAdjacentArticles,
  getApprovedComments,
  getArticleBySlug,
  getProfile,
  getRelatedArticles,
  getSiteSettings,
} from "@/lib/queries";
import { prepareArticleContent } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { articleSchema, breadcrumbSchema, JsonLd } from "@/lib/structured-data";
import { absoluteUrl, formatDate, formatNumber, initials, stripHtml } from "@/lib/utils";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ReadingProgress } from "@/components/site/reading-progress";
import { ShareButtons } from "@/components/site/share-buttons";
import { TocLinks } from "@/components/site/toc-links";
import { ArticleCard } from "@/components/site/article-card";
import { CommentForm } from "@/components/site/comment-form";
import { Seal } from "@/components/site/seal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = isLocale(raw) ? raw : "bn";
  const dict = getDictionary(locale);
  const [article, settings] = await Promise.all([getArticleBySlug(slug, locale), getSiteSettings()]);
  if (!article) {
    return {
      title: dict.notFound.title,
      robots: { index: false, follow: false },
    };
  }

  const description =
    article.seoDescription ||
    article.excerpt ||
    stripHtml(article.content).slice(0, 200) ||
    (locale === "bn" ? settings.seoDescriptionBn : settings.seoDescriptionEn) ||
    "";

  return buildMetadata({
    locale,
    path: `/writings/${article.slug}`,
    title: article.seoTitle || article.title,
    description,
    siteName: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    image: article.coverImage || settings.ogImage,
    type: "article",
    publishedTime: article.publishedAt?.toISOString() ?? null,
    modifiedTime: article.updatedAt.toISOString(),
    authors: [article.byline || (locale === "bn" ? settings.siteNameBn : settings.siteNameEn)],
    keywords: article.categoryName ? [article.categoryName] : undefined,
    availableLocales: article.translations
      .map((translation) => translation.locale)
      .filter((value): value is Locale => value === "bn" || value === "en"),
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const dict = getDictionary(locale);

  const article = await getArticleBySlug(slug, locale);
  if (!article) notFound();

  const [related, adjacent, comments, profile, settings] = await Promise.all([
    getRelatedArticles(article.id, article.categoryId, locale, 3),
    getAdjacentArticles(article.id, article.publishedAt, locale),
    article.allowComments ? getApprovedComments(article.id) : Promise.resolve([]),
    getProfile(),
    getSiteSettings(),
  ]);

  const { html, toc } = prepareArticleContent(article.content);
  const authorName = article.byline || (locale === "bn" ? profile.nameBn : profile.nameEn);
  const siteName = locale === "bn" ? settings.siteNameBn : settings.siteNameEn;
  const shareUrl = absoluteUrl(`/${locale}/writings/${article.slug}`);
  const otherLocale = locale === "bn" ? "en" : "bn";
  const hasTranslation = article.translations.some((translation) => translation.locale === otherLocale);
  const coverAlt = article.coverAlt || article.title;
  const commentsCount = comments.length;

  return (
    <>
      <ReadingProgress />

      <div className="border-b border-line bg-paper-2/30">
        <div className="container-page py-5">
          <Breadcrumbs
            label={locale === "bn" ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            items={[
              { href: `/${locale}`, label: dict.nav.home },
              { href: `/${locale}/writings`, label: dict.writings.title },
              ...(article.categoryName && article.categorySlug
                ? [{ href: `/${locale}/writings?category=${article.categorySlug}`, label: article.categoryName }]
                : []),
              { label: article.title },
            ]}
          />
        </div>
      </div>

      <header className="border-b border-line">
        <div className="container-page pb-10 pt-10 sm:pb-12 sm:pt-14">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <div className="flex flex-wrap items-center gap-3">
                {article.categoryName && article.categorySlug ? (
                  <Link
                    href={`/${locale}/writings?category=${article.categorySlug}`}
                    className="font-ui text-[0.66rem] uppercase tracking-[0.14em] text-burgundy transition-colors hover:text-ink"
                  >
                    {article.categoryName}
                  </Link>
                ) : null}
                {article.isPlaceholder ? (
                  <span className="border border-burgundy/30 px-2 py-0.5 font-ui text-[0.55rem] uppercase tracking-[0.12em] text-burgundy">
                    {locale === "bn" ? "সম্পাদকীয় নোট" : "Editorial note"}
                  </span>
                ) : null}
              </div>

              <h1 className="mt-5 max-w-4xl font-heading text-display-lg font-normal leading-[1.12] text-ink">
                {article.title}
              </h1>
              {article.subtitle ? (
                <p className="mt-5 max-w-3xl font-heading text-[1.2rem] leading-relaxed text-ink-soft sm:text-[1.35rem]">
                  {article.subtitle}
                </p>
              ) : null}

              <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 font-ui text-[0.68rem] text-muted">
                <span className="text-ink-soft">
                  {dict.common.by} {authorName}
                </span>
                <span className="h-3 w-px bg-line" aria-hidden="true" />
                <time dateTime={article.publishedAt?.toISOString()}>
                  {formatDate(article.publishedAt, locale)}
                </time>
                <span className="h-3 w-px bg-line" aria-hidden="true" />
                <span>
                  {locale === "bn"
                    ? `${formatNumber(article.readingMinutes, locale)} ${dict.common.minRead}`
                    : `${article.readingMinutes} ${dict.common.minRead}`}
                </span>
                {article.allowComments ? (
                  <>
                    <span className="h-3 w-px bg-line" aria-hidden="true" />
                    <a href="#comments" className="inline-flex items-center gap-1.5 transition-colors hover:text-ink">
                      <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.5} />
                      {formatNumber(commentsCount, locale)}
                    </a>
                  </>
                ) : null}
              </div>

              {hasTranslation ? (
                <p className="mt-4 font-ui text-[0.66rem] text-muted">
                  <Link
                    href={`/${otherLocale}/writings/${article.slug}`}
                    hrefLang={otherLocale}
                    lang={otherLocale}
                    className="underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
                  >
                    {otherLocale === "bn" ? dict.article.readInBangla : locale === "bn" ? "Read in English" : "Read in English"}
                  </Link>
                </p>
              ) : (
                <p className="mt-4 font-ui text-[0.66rem] text-muted">{dict.writings.translationMissing}</p>
              )}
            </div>

            <div className="flex items-start lg:col-span-3 lg:justify-end">
              <div className="no-print">
                <p className="mb-2 hidden font-ui text-[0.6rem] uppercase tracking-[0.14em] text-muted lg:block">
                  {dict.article.share}
                </p>
                <ShareButtons url={shareUrl} title={article.title} locale={locale} />
              </div>
            </div>
          </div>

          {article.isPlaceholder ? (
            <div className="mt-8 max-w-3xl border-l-2 border-burgundy/50 bg-paper-2/50 px-4 py-3 sm:px-5">
              <p className="font-ui text-[0.78rem] leading-relaxed text-ink-soft">
                {locale === "bn"
                  ? "নোট: এই লেখাটি সংগ্রহালয়ের সম্পাদনা দপ্তরের একটি সম্পাদকীয় নোট—লেখকের মূল রচনা নয়। লেখকের মূল লেখা যাচাই ও অনুমোদনের পর প্রকাশিত হবে।"
                  : "Note: This is an editorial note by the archive, not an original work by the author. Original writings will be published after verification and approval."}
              </p>
            </div>
          ) : null}
        </div>
      </header>

      {article.coverImage ? (
        <div className="bg-paper-2/20">
          <div className="container-page py-8 sm:py-10">
            <figure>
              <div className="relative aspect-[16/9] overflow-hidden border border-line bg-paper-3">
                <Image
                  src={article.coverImage}
                  alt={coverAlt}
                  fill
                  priority
                  sizes="(max-width: 1344px) 100vw, 84rem"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2.5 flex flex-wrap items-start justify-between gap-3 font-ui text-[0.62rem] leading-relaxed text-muted">
                <span>{coverAlt}</span>
                {article.coverCredit ? (
                  article.coverCreditUrl ? (
                    <a
                      href={article.coverCreditUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-line underline-offset-2 hover:text-ink"
                    >
                      {article.coverCredit}
                    </a>
                  ) : (
                    <span>{article.coverCredit}</span>
                  )
                ) : null}
              </figcaption>
            </figure>
          </div>
        </div>
      ) : null}

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <aside className="no-print hidden lg:col-span-2 lg:block">
            {toc.length ? (
              <div className="lg:sticky lg:top-28">
                <TocLinks items={toc} label={dict.article.toc} />
              </div>
            ) : null}
          </aside>

          <div className="min-w-0 lg:col-span-7">
            <article className="reading-body max-w-[46rem]" dangerouslySetInnerHTML={{ __html: html }} />

            {article.sourceUrl ? (
              <p className="mt-10 border-t border-line pt-5 font-ui text-[0.72rem] text-muted">
                {dict.article.source}:{" "}
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink-soft underline decoration-line underline-offset-4 hover:text-burgundy"
                >
                  {article.sourceLabel || article.sourceUrl}
                </a>
              </p>
            ) : null}

            <div className="no-print mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-line py-5">
              <p className="font-ui text-[0.62rem] uppercase tracking-[0.14em] text-muted">{dict.article.share}</p>
              <ShareButtons url={shareUrl} title={article.title} locale={locale} />
            </div>

            <nav
              aria-label={locale === "bn" ? "লেখার মধ্যে চলাচল" : "Article navigation"}
              className="no-print mt-10 grid gap-px border border-line bg-line sm:grid-cols-2"
            >
              {adjacent.previous ? (
                <Link
                  href={`/${locale}/writings/${adjacent.previous.slug}`}
                  rel="prev"
                  className="group flex min-h-[8rem] flex-col justify-between bg-paper p-5 transition-colors hover:bg-paper-2/60"
                >
                  <span className="inline-flex items-center gap-2 font-ui text-[0.6rem] uppercase tracking-[0.14em] text-muted">
                    <ArrowLeft className="h-3.5 w-3.5" /> {dict.article.previous}
                  </span>
                  <span className="mt-4 font-heading text-[1.15rem] leading-snug text-ink transition-colors group-hover:text-burgundy">
                    {adjacent.previous.title}
                  </span>
                </Link>
              ) : (
                <div className="hidden bg-paper sm:block" />
              )}
              {adjacent.next ? (
                <Link
                  href={`/${locale}/writings/${adjacent.next.slug}`}
                  rel="next"
                  className="group flex min-h-[8rem] flex-col items-end justify-between bg-paper p-5 text-right transition-colors hover:bg-paper-2/60"
                >
                  <span className="inline-flex items-center gap-2 font-ui text-[0.6rem] uppercase tracking-[0.14em] text-muted">
                    {dict.article.next} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-4 font-heading text-[1.15rem] leading-snug text-ink transition-colors group-hover:text-burgundy">
                    {adjacent.next.title}
                  </span>
                </Link>
              ) : (
                <div className="hidden bg-paper sm:block" />
              )}
            </nav>

            <p className="mt-8 text-[0.82rem] leading-relaxed text-muted">
              {locale === "bn" ? (
                <>
                  এই লেখায় তথ্যগত সংশোধন বা সূত্র জানাতে{" "}
                  <Link
                    href={`/${locale}/contact`}
                    className="text-burgundy underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy"
                  >
                    যোগাযোগ করুন
                  </Link>
                  ।
                </>
              ) : (
                <>
                  To offer a correction or a source for this piece, please{" "}
                  <Link
                    href={`/${locale}/contact`}
                    className="text-burgundy underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy"
                  >
                    write to the archive
                  </Link>
                  .
                </>
              )}
            </p>

            {article.allowComments ? (
              <section id="comments" className="no-print mt-14 scroll-mt-28 border-t border-line pt-10">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-heading text-[1.65rem] text-ink">
                    {dict.article.comments}
                    <span className="ml-2 font-ui text-[0.66rem] text-muted">{formatNumber(commentsCount, locale)}</span>
                  </h2>
                  <span className="font-ui text-[0.6rem] uppercase tracking-[0.12em] text-muted">{dict.article.commentNote}</span>
                </div>

                {comments.length ? (
                  <ol className="mt-7 divide-y divide-line border-y border-line">
                    {comments.map((comment) => (
                      <li key={comment.id} className="py-6">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line font-ui text-[0.62rem] text-ink-soft">
                            {initials(comment.name)}
                          </span>
                          <div>
                            <p className="font-ui text-[0.78rem] text-ink">{comment.name}</p>
                            <time
                              dateTime={comment.createdAt.toISOString()}
                              className="font-ui text-[0.6rem] text-muted"
                            >
                              {formatDate(comment.createdAt, locale)}
                            </time>
                          </div>
                        </div>
                        <p className="mt-3 whitespace-pre-line text-[0.94rem] leading-[1.85] text-ink-soft">{comment.body}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-6 text-[0.92rem] text-muted">{dict.article.commentsEmpty}</p>
                )}

                <CommentForm locale={locale} articleId={article.id} />
              </section>
            ) : null}
          </div>

          <aside className="no-print hidden lg:col-span-2 lg:col-start-11 lg:block">
            <div className="space-y-8 lg:sticky lg:top-28">
              <div>
                <p className="eyebrow mb-3">{dict.article.share}</p>
                <ShareButtons url={shareUrl} title={article.title} locale={locale} vertical />
              </div>

              <dl className="space-y-3 border-t border-line pt-5 font-ui text-[0.64rem]">
                <div>
                  <dt className="uppercase tracking-[0.12em] text-muted">{dict.common.publishedOn}</dt>
                  <dd className="mt-1 text-ink-soft">{formatDate(article.publishedAt, locale)}</dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.12em] text-muted">{dict.common.updatedOn}</dt>
                  <dd className="mt-1 text-ink-soft">{formatDate(article.updatedAt, locale)}</dd>
                </div>
                {article.categoryName ? (
                  <div>
                    <dt className="uppercase tracking-[0.12em] text-muted">{dict.common.category}</dt>
                    <dd className="mt-1">
                      <Link
                        href={`/${locale}/writings?category=${article.categorySlug}`}
                        className="text-ink-soft transition-colors hover:text-burgundy"
                      >
                        {article.categoryName}
                      </Link>
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="border-t border-line pt-5">
                <Seal className="h-8 w-8 text-burgundy/50" />
                <p className="mt-3 font-ui text-[0.62rem] leading-relaxed text-muted">{siteName}</p>
                <Link
                  href={`/${locale}/writings`}
                  className="mt-4 inline-flex items-center gap-2 font-ui text-[0.62rem] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> {dict.writings.title}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {related.length ? (
        <section className="border-y border-line bg-paper-2/25">
          <div className="container-page py-14 sm:py-16">
            <div className="flex flex-wrap items-end justify-between gap-5 border-t border-line pt-5">
              <div>
                <p className="eyebrow">{locale === "bn" ? "আরও পড়ুন" : "Continue reading"}</p>
                <h2 className="mt-3 font-heading text-display-sm font-normal text-ink">{dict.article.related}</h2>
              </div>
              <Link
                href={`/${locale}/writings`}
                className="inline-flex items-center gap-2 font-ui text-[0.66rem] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-ink"
              >
                {dict.common.viewAll} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ArticleCard key={item.id} article={item} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <JsonLd
        data={[
          articleSchema({
            locale,
            title: article.title,
            description: article.seoDescription || article.excerpt || stripHtml(article.content).slice(0, 200),
            slug: article.slug,
            image: article.coverImage,
            publishedAt: article.publishedAt,
            updatedAt: article.updatedAt,
            category: article.categoryName,
            authorName,
            keywords: article.categoryName ? [article.categoryName] : [],
          }),
          breadcrumbSchema([
            { name: dict.nav.home, url: `/${locale}` },
            { name: dict.writings.title, url: `/${locale}/writings` },
            { name: article.title, url: `/${locale}/writings/${article.slug}` },
          ]),
        ]}
      />
    </>
  );
}
