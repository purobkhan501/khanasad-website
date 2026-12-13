import "server-only";
import { cache } from "react";
import { and, asc, count, desc, eq, gte, ilike, inArray, lte, ne, or, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  articleTranslations,
  articles,
  articleTags,
  authorProfile,
  books,
  categories,
  comments,
  galleryImages,
  siteSettings,
  socialLinks,
  tags,
} from "@/lib/db/schema";
import type { Locale } from "@/lib/i18n";
import { DEFAULT_PROFILE, DEFAULT_SETTINGS } from "@/lib/constants";

const PUBLIC_STATUSES = ["PUBLISHED", "SCHEDULED"] as const;

export type ArticleCard = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  excerpt: string | null;
  coverImage: string | null;
  coverAlt: string | null;
  publishedAt: Date | null;
  updatedAt: Date;
  readingMinutes: number;
  featured: boolean;
  isPlaceholder: boolean;
  categoryName: string | null;
  categorySlug: string | null;
  byline: string | null;
};

export type CategoryWithCount = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  count: number;
};

function publicArticleWhere(locale: Locale): SQL {
  return and(
    inArray(articles.status, [...PUBLIC_STATUSES]),
    lte(articles.publishedAt, new Date()),
    eq(articleTranslations.locale, locale),
    eq(articleTranslations.published, true),
  ) as SQL;
}

const cardSelection = (locale: Locale) => ({
  id: articles.id,
  slug: articles.slug,
  title: articleTranslations.title,
  subtitle: articleTranslations.subtitle,
  excerpt: articleTranslations.excerpt,
  coverImage: articles.coverImage,
  coverAlt: locale === "bn" ? articles.coverAltBn : articles.coverAltEn,
  publishedAt: articles.publishedAt,
  updatedAt: articles.updatedAt,
  readingMinutes: articleTranslations.readingMinutes,
  featured: articles.featured,
  isPlaceholder: articles.isPlaceholder,
  categoryName: locale === "bn" ? categories.nameBn : categories.nameEn,
  categorySlug: categories.slug,
  byline: articleTranslations.byline,
});

export async function listArticles(options: {
  locale: Locale;
  page?: number;
  perPage?: number;
  search?: string;
  category?: string;
  tag?: string;
  sort?: "newest" | "oldest";
}): Promise<{ items: ArticleCard[]; total: number; page: number; perPage: number; pages: number }> {
  const { locale, page = 1, perPage = 8, search, category, tag, sort = "newest" } = options;
  const offset = (Math.max(1, page) - 1) * perPage;

  const conditions: SQL[] = [publicArticleWhere(locale)];
  if (search?.trim()) {
    const term = `%${search.trim().replace(/[%_\\]/g, "\\$&")}%`;
    conditions.push(
      or(
        ilike(articleTranslations.title, term),
        ilike(articleTranslations.subtitle, term),
        ilike(articleTranslations.excerpt, term),
        ilike(articleTranslations.content, term),
      ) as SQL,
    );
  }
  if (category) conditions.push(eq(categories.slug, category));
  if (tag) {
    conditions.push(
      sql`EXISTS (
        SELECT 1 FROM ${articleTags}
        INNER JOIN ${tags} ON ${tags.id} = ${articleTags.tagId}
        WHERE ${articleTags.articleId} = ${articles.id} AND ${tags.slug} = ${tag}
      )` as SQL,
    );
  }
  const where = and(...conditions);

  const rows = await db
    .select(cardSelection(locale))
    .from(articles)
    .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
    .leftJoin(categories, eq(categories.id, articles.categoryId))
    .where(where)
    .orderBy(sort === "oldest" ? asc(articles.publishedAt) : desc(articles.publishedAt))
    .limit(perPage)
    .offset(offset);

  const totalRows = await db
    .select({ value: count(articles.id) })
    .from(articles)
    .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
    .leftJoin(categories, eq(categories.id, articles.categoryId))
    .where(where);

  const total = Number(totalRows[0]?.value ?? 0);

  return {
    items: rows,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export const getFeaturedArticle = cache(async (locale: Locale): Promise<ArticleCard | null> => {
  try {
    const rows = await db
      .select(cardSelection(locale))
      .from(articles)
      .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
      .leftJoin(categories, eq(categories.id, articles.categoryId))
      .where(and(publicArticleWhere(locale), eq(articles.featured, true)))
      .orderBy(desc(articles.publishedAt))
      .limit(1);
    if (rows[0]) return rows[0];

    const fallback = await db
      .select(cardSelection(locale))
      .from(articles)
      .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
      .leftJoin(categories, eq(categories.id, articles.categoryId))
      .where(publicArticleWhere(locale))
      .orderBy(desc(articles.publishedAt))
      .limit(1);
    return fallback[0] ?? null;
  } catch {
    return null;
  }
});

export const getCategoryIndex = cache(async (locale: Locale): Promise<CategoryWithCount[]> => {
  try {
    const rows = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        nameBn: categories.nameBn,
        nameEn: categories.nameEn,
        descriptionBn: categories.descriptionBn,
        descriptionEn: categories.descriptionEn,
        count: count(articleTranslations.id),
      })
      .from(categories)
      .leftJoin(
        articles,
        and(
          eq(articles.categoryId, categories.id),
          inArray(articles.status, [...PUBLIC_STATUSES]),
          lte(articles.publishedAt, new Date()),
        ),
      )
      .leftJoin(
        articleTranslations,
        and(
          eq(articleTranslations.articleId, articles.id),
          eq(articleTranslations.locale, locale),
          eq(articleTranslations.published, true),
        ),
      )
      .groupBy(categories.id)
      .orderBy(asc(categories.sortOrder), asc(categories.nameBn));

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: locale === "bn" ? row.nameBn : row.nameEn,
      description: locale === "bn" ? row.descriptionBn : row.descriptionEn,
      count: Number(row.count),
    }));
  } catch {
    return [];
  }
});

export const getTagIndex = cache(async (locale: Locale) => {
  try {
    const rows = await db
      .select({
        id: tags.id,
        slug: tags.slug,
        nameBn: tags.nameBn,
        nameEn: tags.nameEn,
        count: count(articles.id),
      })
      .from(tags)
      .leftJoin(articleTags, eq(articleTags.tagId, tags.id))
      .leftJoin(
        articles,
        and(
          eq(articles.id, articleTags.articleId),
          inArray(articles.status, [...PUBLIC_STATUSES]),
          lte(articles.publishedAt, new Date()),
        ),
      )
      .leftJoin(
        articleTranslations,
        and(
          eq(articleTranslations.articleId, articles.id),
          eq(articleTranslations.locale, locale),
          eq(articleTranslations.published, true),
        ),
      )
      .groupBy(tags.id)
      .having(sql`count(${articleTranslations.id}) > 0`)
      .orderBy(asc(tags.nameBn));
    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: locale === "bn" ? row.nameBn : row.nameEn,
      count: Number(row.count),
    }));
  } catch {
    return [];
  }
});

export type FullArticle = {
  id: string;
  slug: string;
  coverImage: string | null;
  coverAlt: string | null;
  coverCredit: string | null;
  coverCreditUrl: string | null;
  publishedAt: Date | null;
  updatedAt: Date;
  featured: boolean;
  allowComments: boolean;
  isPlaceholder: boolean;
  sourceUrl: string | null;
  sourceLabel: string | null;
  categoryId: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  title: string;
  subtitle: string | null;
  excerpt: string | null;
  content: string;
  byline: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  readingMinutes: number;
  translations: { locale: string; title: string; slug: string }[];
};

export const getArticleBySlug = cache(async (slug: string, locale: Locale): Promise<FullArticle | null> => {
  try {
    const rows = await db
      .select({
        id: articles.id,
        slug: articles.slug,
        coverImage: articles.coverImage,
        coverAltBn: articles.coverAltBn,
        coverAltEn: articles.coverAltEn,
        coverCredit: articles.coverCredit,
        coverCreditUrl: articles.coverCreditUrl,
        publishedAt: articles.publishedAt,
        updatedAt: articles.updatedAt,
        featured: articles.featured,
        allowComments: articles.allowComments,
        isPlaceholder: articles.isPlaceholder,
        sourceUrl: articles.sourceUrl,
        sourceLabel: articles.sourceLabel,
        categoryId: articles.categoryId,
        categoryNameBn: categories.nameBn,
        categoryNameEn: categories.nameEn,
        categorySlug: categories.slug,
        title: articleTranslations.title,
        subtitle: articleTranslations.subtitle,
        excerpt: articleTranslations.excerpt,
        content: articleTranslations.content,
        byline: articleTranslations.byline,
        seoTitle: articleTranslations.seoTitle,
        seoDescription: articleTranslations.seoDescription,
        readingMinutes: articleTranslations.readingMinutes,
      })
      .from(articles)
      .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
      .leftJoin(categories, eq(categories.id, articles.categoryId))
      .where(and(eq(articles.slug, slug), publicArticleWhere(locale)))
      .limit(1);

    const row = rows[0];
    if (!row) return null;

    const translationRows = await db
      .select({ locale: articleTranslations.locale, title: articleTranslations.title })
      .from(articleTranslations)
      .where(and(eq(articleTranslations.articleId, row.id), eq(articleTranslations.published, true)));

    return {
      ...row,
      coverAlt: locale === "bn" ? row.coverAltBn : row.coverAltEn,
      categoryName: locale === "bn" ? row.categoryNameBn : row.categoryNameEn,
      translations: translationRows.map((t) => ({ ...t, slug: row.slug })),
    };
  } catch {
    return null;
  }
});

export const getRelatedArticles = cache(
  async (articleId: string, categoryId: string | null, locale: Locale, limit = 3): Promise<ArticleCard[]> => {
    try {
      const rows = await db
        .select(cardSelection(locale))
        .from(articles)
        .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
        .leftJoin(categories, eq(categories.id, articles.categoryId))
        .where(
          and(
            publicArticleWhere(locale),
            ne(articles.id, articleId),
            categoryId ? eq(articles.categoryId, categoryId) : sql`true`,
          ),
        )
        .orderBy(desc(articles.publishedAt))
        .limit(limit);
      return rows;
    } catch {
      return [];
    }
  },
);

export const getAdjacentArticles = cache(
  async (articleId: string, publishedAt: Date | null, locale: Locale) => {
    if (!publishedAt) return { previous: null, next: null };
    try {
      const [previousRows, nextRows] = await Promise.all([
        db
          .select(cardSelection(locale))
          .from(articles)
          .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
          .leftJoin(categories, eq(categories.id, articles.categoryId))
          .where(and(publicArticleWhere(locale), ne(articles.id, articleId), lte(articles.publishedAt, publishedAt)))
          .orderBy(desc(articles.publishedAt))
          .limit(1),
        db
          .select(cardSelection(locale))
          .from(articles)
          .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
          .leftJoin(categories, eq(categories.id, articles.categoryId))
          .where(and(publicArticleWhere(locale), ne(articles.id, articleId), gte(articles.publishedAt, publishedAt)))
          .orderBy(asc(articles.publishedAt))
          .limit(1),
      ]);
      return { previous: previousRows[0] ?? null, next: nextRows[0] ?? null };
    } catch {
      return { previous: null, next: null };
    }
  },
);

export const getApprovedComments = cache(async (articleId: string) => {
  try {
    return await db
      .select({
        id: comments.id,
        name: comments.name,
        body: comments.body,
        createdAt: comments.createdAt,
      })
      .from(comments)
      .where(and(eq(comments.articleId, articleId), eq(comments.status, "APPROVED")))
      .orderBy(asc(comments.createdAt));
  } catch {
    return [];
  }
});

export const getSiteSettings = cache(async () => {
  try {
    const rows = await db.select().from(siteSettings).where(eq(siteSettings.id, "main")).limit(1);
    return rows[0] ?? DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export const getProfile = cache(async () => {
  try {
    const rows = await db.select().from(authorProfile).where(eq(authorProfile.id, "main")).limit(1);
    return rows[0] ?? DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
});

export const getSocialLinks = cache(async () => {
  try {
    return await db
      .select()
      .from(socialLinks)
      .where(eq(socialLinks.visible, true))
      .orderBy(asc(socialLinks.sortOrder));
  } catch {
    return [];
  }
});

export const getBooks = cache(async () => {
  try {
    return await db.select().from(books).orderBy(asc(books.sortOrder), desc(books.year));
  } catch {
    return [];
  }
});

export const getGalleryImages = cache(async (category?: string) => {
  try {
    const where = category
      ? and(eq(galleryImages.category, category as "PORTRAIT" | "EVENTS" | "PUBLICATIONS" | "PERSONAL"))
      : undefined;
    return await db.select().from(galleryImages).where(where).orderBy(asc(galleryImages.sortOrder));
  } catch {
    return [];
  }
});

export async function getPublishedCount(locale: Locale): Promise<number> {
  try {
    const rows = await db
      .select({ value: count(articles.id) })
      .from(articles)
      .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
      .where(publicArticleWhere(locale));
    return Number(rows[0]?.value ?? 0);
  } catch {
    return 0;
  }
}

export async function getSitemapEntries() {
  try {
    const rows = await db
      .select({
        slug: articles.slug,
        updatedAt: articles.updatedAt,
        locale: articleTranslations.locale,
      })
      .from(articles)
      .innerJoin(articleTranslations, eq(articleTranslations.articleId, articles.id))
      .where(
        and(
          inArray(articles.status, [...PUBLIC_STATUSES]),
          lte(articles.publishedAt, new Date()),
          // A translation that is still hidden must not be advertised to crawlers.
          eq(articleTranslations.published, true),
        ),
      );
    return rows;
  } catch {
    return [];
  }
}

export async function getRssArticles(locale: Locale, limit = 20) {
  const result = await listArticles({ locale, perPage: limit });
  return result.items;
}
