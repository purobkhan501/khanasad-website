import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";
import type { ArticleCard as ArticleCardType } from "@/lib/queries";
import { formatDate, cn } from "@/lib/utils";

function Cover({
  article,
  locale,
  priority = false,
  className,
  sizes,
}: {
  article: ArticleCardType;
  locale: Locale;
  priority?: boolean;
  className?: string;
  sizes: string;
}) {
  const alt = article.coverAlt || article.title;
  return (
    <div className={cn("relative overflow-hidden bg-paper-3", className)}>
      <Image
        src={article.coverImage || "/images/paper.webp"}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-[1200ms] ease-editorial group-hover:scale-[1.03]"
      />
    </div>
  );
}

export function ArticleCard({
  article,
  locale,
  variant = "grid",
  priority = false,
}: {
  article: ArticleCardType;
  locale: Locale;
  variant?: "grid" | "compact" | "list" | "feature";
  priority?: boolean;
}) {
  const dict = getDictionary(locale);
  const href = `/${locale}/writings/${article.slug}`;
  const category = article.categoryName;
  const meta = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-ui text-[0.66rem] tracking-[0.03em] text-muted">
      {category ? <span className="text-burgundy">{category}</span> : null}
      {category ? <span className="h-2.5 w-px bg-line" aria-hidden="true" /> : null}
      <time dateTime={article.publishedAt?.toISOString()}>{formatDate(article.publishedAt, locale)}</time>
      <span className="h-2.5 w-px bg-line" aria-hidden="true" />
      <span>
        {locale === "bn"
          ? `${article.readingMinutes.toLocaleString("bn-BD")} ${dict.common.minRead}`
          : `${article.readingMinutes} ${dict.common.minRead}`}
      </span>
    </div>
  );

  if (variant === "compact") {
    return (
      <article className="group py-6">
        <Link href={href} className="grid grid-cols-[5.5rem_1fr] gap-4 sm:grid-cols-[7rem_1fr] sm:gap-5">
          <Cover
            article={article}
            locale={locale}
            className="aspect-[4/3]"
            sizes="(max-width: 640px) 88px, 112px"
          />
          <div className="min-w-0">
            <p className="font-ui text-[0.6rem] uppercase tracking-[0.13em] text-burgundy">
              {category ?? dict.common.category}
            </p>
            <h3 className="mt-1.5 font-heading text-[1.05rem] leading-snug text-ink transition-colors group-hover:text-burgundy sm:text-[1.15rem]">
              {article.title}
            </h3>
            <p className="mt-2 font-ui text-[0.62rem] text-muted">{formatDate(article.publishedAt, locale)}</p>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "list") {
    return (
      <article className="group border-b border-line py-7 first:pt-0">
        <Link href={href} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8">
          <div>
            {meta}
            <h3 className="mt-2 font-heading text-[1.4rem] leading-snug text-ink transition-colors group-hover:text-burgundy sm:text-[1.65rem]">
              {article.title}
            </h3>
            {article.excerpt ? (
              <p className="mt-2 max-w-2xl text-[0.94rem] leading-relaxed text-ink-soft line-clamp-2">{article.excerpt}</p>
            ) : null}
          </div>
          <span className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-line text-muted transition-all duration-300 group-hover:border-ink group-hover:text-ink">
            ↗
          </span>
        </Link>
      </article>
    );
  }

  if (variant === "feature") {
    return (
      <article className="group grid gap-7 lg:grid-cols-12 lg:items-center lg:gap-12">
        <Link href={href} className="lg:col-span-7">
          <Cover
            article={article}
            locale={locale}
            priority={priority}
            className="aspect-[16/10]"
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
        </Link>
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="eyebrow">{dict.home.featuredLabel}</span>
            {article.isPlaceholder ? (
              <span className="border border-burgundy/30 px-2 py-0.5 font-ui text-[0.55rem] uppercase tracking-[0.12em] text-burgundy">
                {locale === "bn" ? "নমুনা" : "Sample"}
              </span>
            ) : null}
          </div>
          <div className="mt-5">{meta}</div>
          <h2 className="mt-3 font-heading text-display-sm font-normal leading-[1.18] text-ink">
            <Link href={href} className="link-underline">
              {article.title}
            </Link>
          </h2>
          {article.subtitle ? (
            <p className="mt-3 font-heading text-[1.06rem] leading-relaxed text-ink-soft">{article.subtitle}</p>
          ) : null}
          {article.excerpt ? (
            <p className="mt-4 max-w-xl text-[0.98rem] leading-[1.85] text-ink-soft line-clamp-4">{article.excerpt}</p>
          ) : null}
          <div className="mt-7 flex items-center gap-4">
            <Link href={href} className="btn btn-outline">
              {dict.common.readArticle}
            </Link>
            {article.byline ? (
              <span className="font-ui text-[0.66rem] text-muted">
                {dict.common.by} {article.byline}
              </span>
            ) : null}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col">
      <Link href={href} className="block">
        <Cover
          article={article}
          locale={locale}
          priority={priority}
          className="aspect-[4/3]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 30vw"
        />
      </Link>
      <div className="flex flex-1 flex-col pt-5">
        {meta}
        <h3 className="mt-3 font-heading text-[1.35rem] leading-[1.3] text-ink sm:text-[1.5rem]">
          <Link href={href} className="transition-colors group-hover:text-burgundy">
            {article.title}
          </Link>
        </h3>
        {article.excerpt ? (
          <p className="mt-3 text-[0.92rem] leading-[1.8] text-ink-soft line-clamp-3">{article.excerpt}</p>
        ) : null}
        <div className="mt-auto pt-5">
          <Link
            href={href}
            className="inline-flex items-center gap-2 font-ui text-[0.66rem] uppercase tracking-[0.14em] text-ink-soft transition-colors group-hover:text-burgundy"
            aria-label={`${dict.common.readMore}: ${article.title}`}
          >
            {dict.common.readMore} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
