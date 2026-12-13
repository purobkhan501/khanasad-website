import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale, getDictionary } from "@/lib/i18n";
import {
  getCategoryIndex,
  getFeaturedArticle,
  getSiteSettings,
  getTagIndex,
  listArticles,
} from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { formatNumber, toBnDigits } from "@/lib/utils";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ArticleCard } from "@/components/site/article-card";
import { EmptyState } from "@/components/site/empty-state";
import { Pagination } from "@/components/site/pagination";
import { Reveal } from "@/components/site/reveal";
import { Seal } from "@/components/site/seal";

export const dynamic = "force-dynamic";

const PER_PAGE = 9;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "bn";
  const dict = getDictionary(locale);
  const sp = await searchParams;
  const q = firstValue(sp.q).trim();
  const category = firstValue(sp.category);
  const tag = firstValue(sp.tag);
  const settings = await getSiteSettings();
  const description = dict.writings.intro;
  return buildMetadata({
    locale,
    path: "/writings",
    title: dict.meta.writings,
    description,
    siteName: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    image: settings.ogImage,
    noindex: Boolean(q || tag),
    keywords: [
      locale === "bn" ? "প্রবন্ধ" : "essays",
      locale === "bn" ? "সাহিত্য" : "literature",
      category || "",
    ].filter(Boolean),
  });
}

export default async function WritingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const dict = getDictionary(locale);

  const sp = await searchParams;
  const q = firstValue(sp.q).trim().slice(0, 120);
  const category = firstValue(sp.category).trim().slice(0, 90);
  const tag = firstValue(sp.tag).trim().slice(0, 90);
  const sort = firstValue(sp.sort) === "oldest" ? "oldest" : "newest";
  const parsedPage = Number.parseInt(firstValue(sp.page), 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.min(parsedPage, 999) : 1;

  const [result, categories, tagIndex, featured] = await Promise.all([
    listArticles({ locale, page, perPage: PER_PAGE, search: q, category, tag, sort }),
    getCategoryIndex(locale),
    getTagIndex(locale),
    page === 1 && !q && !category && !tag && sort === "newest" ? getFeaturedArticle(locale) : Promise.resolve(null),
  ]);

  const hrefFor = (overrides: {
    page?: number;
    q?: string;
    category?: string;
    tag?: string;
    sort?: "newest" | "oldest";
  }) => {
    const params = new URLSearchParams();
    const nextQ = overrides.q !== undefined ? overrides.q : q;
    const nextCategory = overrides.category !== undefined ? overrides.category : category;
    const nextTag = overrides.tag !== undefined ? overrides.tag : tag;
    const nextSort = overrides.sort !== undefined ? overrides.sort : sort;
    if (nextQ) params.set("q", nextQ);
    if (nextCategory) params.set("category", nextCategory);
    if (nextTag) params.set("tag", nextTag);
    if (nextSort !== "newest") params.set("sort", nextSort);
    if (overrides.page && overrides.page > 1) params.set("page", String(overrides.page));
    const query = params.toString();
    return `/${locale}/writings${query ? `?${query}` : ""}`;
  };

  const activeCategory = categories.find((item) => item.slug === category);
  const activeTag = tagIndex.find((item) => item.slug === tag);
  const hasFilters = Boolean(q || category || tag || sort === "oldest");
  const gridItems = featured ? result.items.filter((item) => item.id !== featured.id) : result.items;
  const num = (value: number) => (locale === "bn" ? toBnDigits(value) : String(value));
  const allCount = categories.reduce((sum, item) => sum + item.count, 0);
  const totalLabel =
    locale === "bn"
      ? `${formatNumber(result.total, locale)} টি লেখা`
      : `${result.total} piece${result.total === 1 ? "" : "s"}`;

  return (
    <>
      <div className="border-b border-line bg-paper-2/30">
        <div className="container-page py-5">
          <Breadcrumbs
            label={locale === "bn" ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            items={[
              { href: `/${locale}`, label: dict.nav.home },
              { label: dict.writings.title },
            ]}
          />
        </div>
      </div>

      <header className="border-b border-line">
        <div className="container-page grid gap-10 pb-12 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-12 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">
              {num(2)} <span className="mx-2 text-line">/</span> {dict.writings.kicker}
            </p>
            <h1 className="mt-5 font-heading text-display-lg font-normal text-ink">{dict.writings.title}</h1>
            <p className="mt-6 max-w-2xl text-[1.02rem] leading-[1.9] text-ink-soft">{dict.writings.intro}</p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <div className="border border-line bg-paper-2/40 p-6">
              <div className="flex items-center justify-between gap-4">
                <p className="eyebrow">{dict.writings.resultsLabel}</p>
                <Seal className="h-7 w-7 text-burgundy/60" />
              </div>
              <p className="mt-4 font-heading text-[2.6rem] leading-none text-ink">
                {locale === "bn" ? toBnDigits(String(result.total).padStart(2, "0")) : String(result.total).padStart(2, "0")}
              </p>
              <p className="mt-3 border-t border-line pt-4 text-[0.85rem] leading-relaxed text-muted">
                {dict.writings.archiveNote}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="border-b border-line bg-paper-2/30">
        <div className="container-page py-5">
          <form
            method="get"
            action={`/${locale}/writings`}
            role="search"
            className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_12rem_11rem_auto]"
          >
            <div className="relative">
              <label htmlFor="archive-search" className="sr-only">
                {dict.common.search}
              </label>
              <SearchIcon
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <input
                id="archive-search"
                name="q"
                type="search"
                defaultValue={q}
                maxLength={120}
                placeholder={dict.common.searchPlaceholder}
                className="field h-11 bg-paper/70 pl-10"
              />
            </div>

            <div>
              <label htmlFor="archive-category" className="sr-only">
                {dict.common.category}
              </label>
              <select id="archive-category" name="category" defaultValue={category} className="field h-11 bg-paper/70">
                <option value="">{dict.common.all}</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="archive-sort" className="sr-only">
                {dict.writings.sortLabel}
              </label>
              <select id="archive-sort" name="sort" defaultValue={sort} className="field h-11 bg-paper/70">
                <option value="newest">{dict.common.newest}</option>
                <option value="oldest">{dict.common.oldest}</option>
              </select>
            </div>

            {tag ? <input type="hidden" name="tag" value={tag} /> : null}

            <div className="flex items-center gap-2">
              <button type="submit" className="btn h-11 flex-1 px-5 lg:flex-none">
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
                {dict.common.search}
              </button>
              {hasFilters ? (
                <Link
                  href={`/${locale}/writings`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-ink hover:text-ink"
                  aria-label={dict.common.reset}
                  title={dict.common.reset}
                >
                  <X className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
          </form>

          {hasFilters ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-ui text-[0.66rem] text-muted">
              <span>{locale === "bn" ? "সক্রিয় ফিল্টার" : "Active filters"}:</span>
              {q ? (
                <span className="inline-flex items-center gap-1.5 border border-line bg-paper px-2 py-1 text-ink-soft">
                  “{q}”
                  <Link href={hrefFor({ q: "", page: 1 })} aria-label={dict.common.reset} className="text-muted hover:text-ink">
                    ×
                  </Link>
                </span>
              ) : null}
              {activeCategory ? (
                <span className="inline-flex items-center gap-1.5 border border-line bg-paper px-2 py-1 text-ink-soft">
                  {activeCategory.name}
                  <Link
                    href={hrefFor({ category: "", page: 1 })}
                    aria-label={dict.common.reset}
                    className="text-muted hover:text-ink"
                  >
                    ×
                  </Link>
                </span>
              ) : null}
              {activeTag ? (
                <span className="inline-flex items-center gap-1.5 border border-line bg-paper px-2 py-1 text-ink-soft">
                  #{activeTag.name}
                  <Link href={hrefFor({ tag: "", page: 1 })} aria-label={dict.common.reset} className="text-muted hover:text-ink">
                    ×
                  </Link>
                </span>
              ) : null}
              {sort === "oldest" ? (
                <span className="inline-flex items-center gap-1.5 border border-line bg-paper px-2 py-1 text-ink-soft">
                  {dict.common.oldest}
                  <Link href={hrefFor({ sort: "newest", page: 1 })} aria-label={dict.common.reset} className="text-muted hover:text-ink">
                    ×
                  </Link>
                </span>
              ) : null}
              <Link href={`/${locale}/writings`} className="underline decoration-line underline-offset-4 hover:text-ink">
                {dict.common.reset}
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      <div className="container-page grid gap-14 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-8">
          {featured ? (
            <section className="mb-14">
              <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
                <p className="eyebrow">{dict.writings.featured}</p>
                <span className="font-ui text-[0.6rem] uppercase tracking-[0.14em] text-muted">
                  {locale === "bn" ? "সম্পাদকের নির্বাচন" : "Editor's selection"}
                </span>
              </div>
              <ArticleCard article={featured} locale={locale} variant="feature" priority />
            </section>
          ) : null}

          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
            <h2 className="font-heading text-[1.35rem] text-ink">
              {q || category || tag
                ? locale === "bn"
                  ? "অনুসন্ধানের ফলাফল"
                  : "Search results"
                : locale === "bn"
                  ? "সব লেখা"
                  : "All writing"}
            </h2>
            <p className="font-ui text-[0.66rem] text-muted">
              {totalLabel} · {sort === "oldest" ? dict.common.oldest : dict.common.newest}
            </p>
          </div>

          {gridItems.length ? (
            <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2">
              {gridItems.map((article, index) => (
                <Reveal key={article.id} delay={index * 0.04}>
                  <ArticleCard article={article} locale={locale} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState
                title={dict.common.noResults}
                text={hasFilters ? dict.writings.noResultsHint : dict.writings.archiveNote}
                action={
                  hasFilters ? (
                    <Link href={`/${locale}/writings`} className="btn btn-outline">
                      {dict.common.reset}
                    </Link>
                  ) : (
                    <Link href={`/${locale}/contact`} className="btn btn-outline">
                      {dict.nav.contact}
                    </Link>
                  )
                }
              />
            </div>
          )}

          {result.pages > 1 ? (
            <Pagination
              current={page}
              pages={result.pages}
              hrefFor={(nextPage) => hrefFor({ page: nextPage })}
              locale={locale}
              prevLabel={dict.common.previous}
              nextLabel={dict.common.next}
              pageLabel={dict.common.page}
              className="mt-14"
            />
          ) : null}
        </div>

        <aside className="lg:col-span-3 lg:col-start-10">
          <div className="space-y-10 lg:sticky lg:top-28">
            <section>
              <h2 className="eyebrow">{dict.writings.categoryTitle}</h2>
              <ul className="mt-4 border-t border-line">
                <li>
                  <Link
                    href={hrefFor({ category: "", page: 1 })}
                    aria-current={!category ? "true" : undefined}
                    className={`flex items-baseline justify-between gap-3 border-b border-line py-2.5 text-[0.88rem] transition-colors ${
                      !category ? "text-burgundy" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {dict.common.all}
                    <span className="font-ui text-[0.6rem] text-muted">{formatNumber(allCount, locale)}</span>
                  </Link>
                </li>
                {categories.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={hrefFor({ category: item.slug, page: 1 })}
                      aria-current={category === item.slug ? "true" : undefined}
                      className={`flex items-baseline justify-between gap-3 border-b border-line py-2.5 text-[0.88rem] transition-colors ${
                        category === item.slug ? "text-burgundy" : "text-ink-soft hover:text-ink"
                      }`}
                    >
                      <span>{item.name}</span>
                      <span className="font-ui text-[0.6rem] text-muted">
                        {item.count > 0 ? formatNumber(item.count, locale) : "—"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {tagIndex.length ? (
              <section>
                <h2 className="eyebrow">{dict.writings.tagsTitle}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {tagIndex.map((item) => (
                    <Link
                      key={item.id}
                      href={hrefFor({ tag: item.slug, page: 1 })}
                      className={`tag transition-colors hover:border-ink hover:text-ink ${
                        tag === item.slug ? "border-burgundy text-burgundy" : ""
                      }`}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="border border-line bg-paper-2/40 p-5">
              <p className="eyebrow">{dict.home.note}</p>
              <p className="mt-3 text-[0.82rem] leading-[1.75] text-ink-soft">{dict.writings.archiveNote}</p>
              <Link
                href={`/${locale}/about`}
                className="mt-5 inline-flex items-center gap-2 font-ui text-[0.64rem] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-burgundy"
              >
                {dict.nav.about} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </section>

            <section className="border-t border-line pt-5">
              <p className="eyebrow">{dict.newsletter.kicker}</p>
              <p className="mt-3 text-[0.82rem] leading-[1.75] text-muted">{dict.newsletter.intro}</p>
              <Link
                href={`/${locale}#newsletter`}
                className="mt-4 inline-flex items-center gap-2 font-ui text-[0.64rem] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-burgundy"
              >
                {dict.newsletter.submit} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </section>
          </div>
        </aside>
      </div>
    </>
  );
}
