import "server-only";
import { and, asc, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  articleTags,
  articleTranslations,
  articles,
  books,
  categories,
  comments,
  contactMessages,
  galleryImages,
  socialLinks,
  subscribers,
  tags,
  users,
} from "@/lib/db/schema";
import type { ArticleTranslation, Category, Tag } from "@/lib/db/schema";

export type AdminArticleListItem = {
  id: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED";
  featured: boolean;
  isPlaceholder: boolean;
  publishedAt: Date | null;
  updatedAt: Date;
  categoryName: string | null;
  titleBn: string | null;
  titleEn: string | null;
  hasBn: boolean;
  hasEn: boolean;
};

export async function listAdminArticles(options: {
  page?: number;
  perPage?: number;
  search?: string;
  status?: string;
}): Promise<{ items: AdminArticleListItem[]; total: number; pages: number; page: number; perPage: number }> {
  const page = Math.max(1, options.page ?? 1);
  const perPage = options.perPage ?? 20;
  const offset = (page - 1) * perPage;
  const conditions: SQL[] = [];

  if (options.status && ["DRAFT", "PUBLISHED", "SCHEDULED"].includes(options.status)) {
    conditions.push(eq(articles.status, options.status as "DRAFT" | "PUBLISHED" | "SCHEDULED"));
  }

  if (options.search?.trim()) {
    const term = `%${options.search.trim().replace(/[%_\\]/g, "\\$&")}%`;
    conditions.push(
      or(
        ilike(articles.slug, term),
        sql`EXISTS (
          SELECT 1 FROM ${articleTranslations}
          WHERE ${articleTranslations.articleId} = ${articles.id}
          AND (${articleTranslations.title} ILIKE ${term} OR ${articleTranslations.subtitle} ILIKE ${term})
        )`,
      ) as SQL,
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select({
      id: articles.id,
      slug: articles.slug,
      status: articles.status,
      featured: articles.featured,
      isPlaceholder: articles.isPlaceholder,
      publishedAt: articles.publishedAt,
      updatedAt: articles.updatedAt,
      categoryName: categories.nameEn,
    })
    .from(articles)
    .leftJoin(categories, eq(categories.id, articles.categoryId))
    .where(where)
    .orderBy(desc(articles.updatedAt))
    .limit(perPage)
    .offset(offset);

  const totalRows = await db.select({ value: count(articles.id) }).from(articles).where(where);
  const total = Number(totalRows[0]?.value ?? 0);

  const translations = rows.length
    ? await db
        .select({
          articleId: articleTranslations.articleId,
          locale: articleTranslations.locale,
          title: articleTranslations.title,
          published: articleTranslations.published,
        })
        .from(articleTranslations)
        .where(
          inArray(
            articleTranslations.articleId,
            rows.map((row) => row.id),
          ),
        )
    : [];

  const translationMap = new Map<string, { bn?: string; en?: string }>();
  for (const translation of translations) {
    const entry = translationMap.get(translation.articleId) ?? {};
    if (translation.locale === "bn") entry.bn = translation.title;
    if (translation.locale === "en") entry.en = translation.title;
    translationMap.set(translation.articleId, entry);
  }

  return {
    items: rows.map((row) => {
      const map = translationMap.get(row.id);
      return {
        ...row,
        titleBn: map?.bn ?? null,
        titleEn: map?.en ?? null,
        hasBn: Boolean(map?.bn),
        hasEn: Boolean(map?.en),
      };
    }),
    total,
    pages: Math.max(1, Math.ceil(total / perPage)),
    page,
    perPage,
  };
}

export type AdminArticleDetail = {
  article: typeof articles.$inferSelect;
  translations: Partial<Record<"bn" | "en", ArticleTranslation>>;
  tagIds: string[];
};

export async function getAdminArticle(id: string): Promise<AdminArticleDetail | null> {
  const articleRows = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
  const article = articleRows[0];
  if (!article) return null;

  const [translations, tagRows] = await Promise.all([
    db.select().from(articleTranslations).where(eq(articleTranslations.articleId, id)),
    db.select({ tagId: articleTags.tagId }).from(articleTags).where(eq(articleTags.articleId, id)),
  ]);

  const map: Partial<Record<"bn" | "en", ArticleTranslation>> = {};
  for (const translation of translations) {
    map[translation.locale as "bn" | "en"] = translation;
  }

  return {
    article,
    translations: map,
    tagIds: tagRows.map((row) => row.tagId),
  };
}

export async function getAdminCategories(): Promise<(Category & { articleCount: number })[]> {
  const rows = await db
    .select({
      id: categories.id,
      slug: categories.slug,
      nameBn: categories.nameBn,
      nameEn: categories.nameEn,
      descriptionBn: categories.descriptionBn,
      descriptionEn: categories.descriptionEn,
      sortOrder: categories.sortOrder,
      createdAt: categories.createdAt,
      articleCount: count(articles.id),
    })
    .from(categories)
    .leftJoin(articles, eq(articles.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.nameEn));

  return rows.map((row) => ({ ...row, articleCount: Number(row.articleCount) }));
}

export async function getAdminTags(): Promise<(Tag & { articleCount: number })[]> {
  const rows = await db
    .select({
      id: tags.id,
      slug: tags.slug,
      nameBn: tags.nameBn,
      nameEn: tags.nameEn,
      createdAt: tags.createdAt,
      articleCount: count(articleTags.articleId),
    })
    .from(tags)
    .leftJoin(articleTags, eq(articleTags.tagId, tags.id))
    .groupBy(tags.id)
    .orderBy(asc(tags.nameEn), asc(tags.nameBn));

  return rows.map((row) => ({ ...row, articleCount: Number(row.articleCount) }));
}

export async function getAdminBooks() {
  return db.select().from(books).orderBy(asc(books.sortOrder), desc(books.year));
}

export async function getAdminBook(id: string) {
  const rows = await db.select().from(books).where(eq(books.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getAdminGallery() {
  return db.select().from(galleryImages).orderBy(asc(galleryImages.sortOrder), desc(galleryImages.createdAt));
}

export async function getAdminGalleryImage(id: string) {
  const rows = await db.select().from(galleryImages).where(eq(galleryImages.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getAdminMessages(status?: string) {
  const where =
    status && ["NEW", "READ", "ARCHIVED"].includes(status)
      ? eq(contactMessages.status, status as "NEW" | "READ" | "ARCHIVED")
      : undefined;
  return db.select().from(contactMessages).where(where).orderBy(desc(contactMessages.createdAt)).limit(200);
}

export type AdminComment = {
  id: string;
  name: string;
  email: string;
  body: string;
  status: "PENDING" | "APPROVED" | "SPAM";
  createdAt: Date;
  articleId: string;
  articleSlug: string;
  articleTitle: string | null;
};

export async function getAdminComments(status?: string): Promise<AdminComment[]> {
  const conditions: SQL[] = [];
  if (status && ["PENDING", "APPROVED", "SPAM"].includes(status)) {
    conditions.push(eq(comments.status, status as "PENDING" | "APPROVED" | "SPAM"));
  }
  const rows = await db
    .select({
      id: comments.id,
      name: comments.name,
      email: comments.email,
      body: comments.body,
      status: comments.status,
      createdAt: comments.createdAt,
      articleId: articles.id,
      articleSlug: articles.slug,
      articleTitle: articleTranslations.title,
    })
    .from(comments)
    .innerJoin(articles, eq(articles.id, comments.articleId))
    .leftJoin(
      articleTranslations,
      and(eq(articleTranslations.articleId, articles.id), eq(articleTranslations.locale, "bn")),
    )
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(comments.createdAt))
    .limit(200);

  return rows;
}

export async function getAdminSubscribers(status?: string) {
  const where =
    status && ["ACTIVE", "PENDING", "UNSUBSCRIBED"].includes(status)
      ? eq(subscribers.status, status as "ACTIVE" | "PENDING" | "UNSUBSCRIBED")
      : undefined;
  return db.select().from(subscribers).where(where).orderBy(desc(subscribers.createdAt)).limit(1000);
}

export async function getAdminUsers() {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .orderBy(asc(users.name));
}

export async function getAdminSocialLinks() {
  return db.select().from(socialLinks).orderBy(asc(socialLinks.sortOrder));
}

export async function getAdminStats() {
  const [
    published,
    drafts,
    scheduled,
    pendingComments,
    newMessages,
    activeSubscribers,
    galleryCount,
    bookCount,
    tagCount,
    categoryCount,
  ] = await Promise.all([
    db.select({ value: count() }).from(articles).where(eq(articles.status, "PUBLISHED")),
    db.select({ value: count() }).from(articles).where(eq(articles.status, "DRAFT")),
    db.select({ value: count() }).from(articles).where(eq(articles.status, "SCHEDULED")),
    db.select({ value: count() }).from(comments).where(eq(comments.status, "PENDING")),
    db.select({ value: count() }).from(contactMessages).where(eq(contactMessages.status, "NEW")),
    db.select({ value: count() }).from(subscribers).where(eq(subscribers.status, "ACTIVE")),
    db.select({ value: count() }).from(galleryImages),
    db.select({ value: count() }).from(books),
    db.select({ value: count() }).from(tags),
    db.select({ value: count() }).from(categories),
  ]);

  const value = (rows: { value: number }[]) => Number(rows[0]?.value ?? 0);
  return {
    published: value(published),
    drafts: value(drafts),
    scheduled: value(scheduled),
    pendingComments: value(pendingComments),
    newMessages: value(newMessages),
    activeSubscribers: value(activeSubscribers),
    gallery: value(galleryCount),
    books: value(bookCount),
    tags: value(tagCount),
    categories: value(categoryCount),
  };
}

export async function getRecentArticles(limit = 6) {
  const rows = await db
    .select({
      id: articles.id,
      slug: articles.slug,
      status: articles.status,
      updatedAt: articles.updatedAt,
      title: articleTranslations.title,
    })
    .from(articles)
    .leftJoin(
      articleTranslations,
      and(eq(articleTranslations.articleId, articles.id), eq(articleTranslations.locale, "bn")),
    )
    .orderBy(desc(articles.updatedAt))
    .limit(limit);
  return rows;
}

export async function getRecentMessages(limit = 5) {
  return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(limit);
}

export async function getRecentPendingComments(limit = 5) {
  return db
    .select({
      id: comments.id,
      name: comments.name,
      body: comments.body,
      createdAt: comments.createdAt,
      articleSlug: articles.slug,
      articleTitle: articleTranslations.title,
    })
    .from(comments)
    .innerJoin(articles, eq(articles.id, comments.articleId))
    .leftJoin(
      articleTranslations,
      and(eq(articleTranslations.articleId, articles.id), eq(articleTranslations.locale, "bn")),
    )
    .where(eq(comments.status, "PENDING"))
    .orderBy(desc(comments.createdAt))
    .limit(limit);
}
