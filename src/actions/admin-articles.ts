"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  articleTags,
  articleTranslations,
  articles,
  tags as tagsTable,
} from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { sanitizeArticleHtml } from "@/lib/content";
import { createSlug, excerptFromHtml, parseSiteDateTimeInput, readingMinutes, stripHtml, validSlug } from "@/lib/utils";
import type { AdminFormState } from "@/lib/admin/types";

type ParsedTranslation = {
  locale: "bn" | "en";
  title: string;
  subtitle: string | null;
  excerpt: string | null;
  content: string;
  byline: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  published: boolean;
};

const ARTICLE_STATUSES = ["DRAFT", "PUBLISHED", "SCHEDULED"] as const;
type ArticleStatus = (typeof ARTICLE_STATUSES)[number];

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ASSET_PATTERN = /^\/(images|uploads)\/[A-Za-z0-9/_.-]+$/;

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function nullable(value: string): string | null {
  return value.length ? value : null;
}

function assetPath(value: string, errors: Record<string, string>, key: string): string | null {
  if (!value) return null;
  if (!ASSET_PATTERN.test(value)) {
    errors[key] = "Use an uploaded image or a path beginning with /images/ or /uploads/.";
    return null;
  }
  return value;
}

function httpUrl(value: string, errors: Record<string, string>, key: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("protocol");
    return url.toString();
  } catch {
    errors[key] = "Enter a complete http:// or https:// address.";
    return null;
  }
}

// The date field is entered in Bangladesh time, regardless of the server's time zone.
function parseDateTime(value: string): Date | null {
  return parseSiteDateTimeInput(value);
}

function readTranslation(formData: FormData, locale: "bn" | "en"): ParsedTranslation {
  const suffix = locale === "bn" ? "Bn" : "En";
  const rawContent = String(formData.get(`content${suffix}`) ?? "");
  const content = sanitizeArticleHtml(rawContent);
  const title = text(formData, `title${suffix}`);
  const excerpt = text(formData, `excerpt${suffix}`);
  return {
    locale,
    title,
    subtitle: nullable(text(formData, `subtitle${suffix}`)),
    excerpt: nullable(excerpt || excerptFromHtml(content, 240)),
    content,
    byline: nullable(text(formData, `byline${suffix}`)),
    seoTitle: nullable(text(formData, `seoTitle${suffix}`)),
    seoDescription: nullable(text(formData, `seoDescription${suffix}`)),
    published: formData.get(`published${suffix}`) === "on",
  };
}

function revalidateArticle(slug: string) {
  for (const locale of ["bn", "en"] as const) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/writings`);
    revalidatePath(`/${locale}/writings/${slug}`);
  }
  revalidatePath("/admin/articles");
  revalidatePath("/sitemap.xml");
  revalidatePath("/rss.xml");
}

export async function saveArticle(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const user = await requireUser();
  const errors: Record<string, string> = {};

  const rawId = text(formData, "id");
  const id = rawId && UUID_PATTERN.test(rawId) ? rawId : null;
  if (rawId && !id) return { status: "error", message: "The article reference is invalid." };

  const rawStatus = text(formData, "status");
  const status: ArticleStatus = ARTICLE_STATUSES.includes(rawStatus as ArticleStatus)
    ? (rawStatus as ArticleStatus)
    : "DRAFT";

  const rawSlug = text(formData, "slug").toLowerCase();
  const englishTitle = text(formData, "titleEn");
  const slug = rawSlug || (englishTitle ? createSlug(englishTitle, "") : "");
  if (!slug) {
    errors.slug = "Enter a URL slug (for example: ekti-pathokkhor-suchona).";
  } else if (!validSlug(slug)) {
    errors.slug = "The slug may use only lowercase letters, numbers and single hyphens.";
  }

  const translations = [readTranslation(formData, "bn"), readTranslation(formData, "en")];
  const bn = translations[0];
  const en = translations[1];

  if (!bn.title) errors.titleBn = "The Bangla title is required.";
  if (!en.title && (text(formData, "subtitleEn") || stripHtml(en.content))) {
    errors.titleEn = "Add an English title before adding English content.";
  }

  const enHasContent = Boolean(en.title || stripHtml(en.content));
  if (status !== "DRAFT") {
    if (!bn.title || !stripHtml(bn.content)) {
      errors.contentBn = "A published or scheduled article needs a Bangla title and body.";
    }
    if (enHasContent && !stripHtml(en.content)) {
      errors.contentEn = "The English translation has a title but no body.";
    }
  }

  for (const translation of translations) {
    if (translation.seoTitle && translation.seoTitle.length > 70) {
      errors[`seoTitle${translation.locale === "bn" ? "Bn" : "En"}`] = "Keep the SEO title under 70 characters.";
    }
    if (translation.seoDescription && translation.seoDescription.length > 180) {
      errors[`seoDescription${translation.locale === "bn" ? "Bn" : "En"}`] =
        "Keep the SEO description under 180 characters.";
    }
    if (translation.title.length > 240) {
      errors[`title${translation.locale === "bn" ? "Bn" : "En"}`] = "The title is too long (maximum 240).";
    }
  }

  const categoryRaw = text(formData, "categoryId");
  if (categoryRaw && !UUID_PATTERN.test(categoryRaw)) {
    errors.categoryId = "Choose a valid category.";
  }
  const categoryId = categoryRaw && UUID_PATTERN.test(categoryRaw) ? categoryRaw : null;

  const tagIds = formData
    .getAll("tagIds")
    .map(String)
    .filter((value) => UUID_PATTERN.test(value));
  if (tagIds.length) {
    const existing = await db.select({ id: tagsTable.id }).from(tagsTable);
    const allowed = new Set(existing.map((row) => row.id));
    const filtered = tagIds.filter((tagId) => allowed.has(tagId));
    tagIds.length = 0;
    tagIds.push(...filtered);
  }

  const coverImage = assetPath(text(formData, "coverImage"), errors, "coverImage");
  const sourceUrl = httpUrl(text(formData, "sourceUrl"), errors, "sourceUrl");
  const coverCreditUrl = httpUrl(text(formData, "coverCreditUrl"), errors, "coverCreditUrl");

  let publishedAt = parseDateTime(text(formData, "publishedAt"));
  if (text(formData, "publishedAt") && !publishedAt) {
    errors.publishedAt = "Choose a valid publication date.";
  }
  if (status === "PUBLISHED" && publishedAt && publishedAt.getTime() > Date.now() + 5 * 60 * 1000) {
    errors.publishedAt = "This date is in the future. Save it as scheduled instead.";
  }
  if (status === "SCHEDULED" && (!publishedAt || publishedAt.getTime() <= Date.now())) {
    errors.publishedAt = "A scheduled article needs a publication date in the future.";
  }
  if (status === "PUBLISHED" && !publishedAt) publishedAt = new Date();

  if (Object.keys(errors).length) {
    return {
      status: "error",
      message: "The article could not be saved. Please review the highlighted fields.",
      errors,
    };
  }

  const duplicate = await db
    .select({ id: articles.id })
    .from(articles)
    .where(id ? and(eq(articles.slug, slug), ne(articles.id, id)) : eq(articles.slug, slug))
    .limit(1);
  if (duplicate.length) {
    return {
      status: "error",
      message: "The article could not be saved.",
      errors: { slug: "That slug is already used by another article." },
    };
  }

  const articleValues = {
    slug,
    coverImage,
    coverAltBn: nullable(text(formData, "coverAltBn")),
    coverAltEn: nullable(text(formData, "coverAltEn")),
    coverCredit: nullable(text(formData, "coverCredit")),
    coverCreditUrl,
    categoryId,
    status,
    featured: formData.get("featured") === "on",
    allowComments: formData.get("allowComments") === "on",
    sourceUrl,
    sourceLabel: nullable(text(formData, "sourceLabel")),
    isPlaceholder: formData.get("isPlaceholder") === "on",
    publishedAt,
    updatedAt: new Date(),
  };

  let articleId = id;

  try {
    await db.transaction(async (tx) => {
      if (articleId) {
        await tx.update(articles).set(articleValues).where(eq(articles.id, articleId));
      } else {
        const inserted = await tx
          .insert(articles)
          .values({ ...articleValues, authorId: user.id })
          .returning({ id: articles.id });
        articleId = inserted[0].id;
      }

      if (!articleId) throw new Error("Article id missing after insert");

      for (const translation of translations) {
        const hasTranslation =
          translation.locale === "bn" || Boolean(translation.title || stripHtml(translation.content));

        if (!hasTranslation) {
          await tx
            .delete(articleTranslations)
            .where(
              and(
                eq(articleTranslations.articleId, articleId),
                eq(articleTranslations.locale, translation.locale),
              ),
            );
          continue;
        }

        const values = {
          articleId,
          locale: translation.locale,
          title: translation.title,
          subtitle: translation.subtitle,
          excerpt: translation.excerpt,
          content: translation.content,
          byline: translation.byline,
          seoTitle: translation.seoTitle,
          seoDescription: translation.seoDescription,
          readingMinutes: readingMinutes(translation.content, translation.locale),
          published: translation.published,
        };

        await tx
          .insert(articleTranslations)
          .values(values)
          .onConflictDoUpdate({
            target: [articleTranslations.articleId, articleTranslations.locale],
            set: {
              title: values.title,
              subtitle: values.subtitle,
              excerpt: values.excerpt,
              content: values.content,
              byline: values.byline,
              seoTitle: values.seoTitle,
              seoDescription: values.seoDescription,
              readingMinutes: values.readingMinutes,
              published: values.published,
            },
          });
      }

      await tx.delete(articleTags).where(eq(articleTags.articleId, articleId));
      if (tagIds.length) {
        await tx.insert(articleTags).values(tagIds.map((tagId) => ({ articleId: articleId!, tagId })));
      }
    });
  } catch (error) {
    console.error("[admin] could not save article", error);
    return { status: "error", message: "The article could not be saved. Please try again." };
  }

  revalidateArticle(slug);
  redirect(`/admin/articles/${articleId}?saved=1`);
}

export async function deleteArticle(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!UUID_PATTERN.test(id)) redirect("/admin/articles?error=invalid");

  const rows = await db.select({ slug: articles.slug }).from(articles).where(eq(articles.id, id)).limit(1);
  if (!rows[0]) redirect("/admin/articles?error=missing");

  await db.delete(articles).where(eq(articles.id, id));
  revalidateArticle(rows[0].slug);
  redirect("/admin/articles?deleted=1");
}

export async function toggleArticleFeatured(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!UUID_PATTERN.test(id)) redirect("/admin/articles?error=invalid");

  const rows = await db
    .select({ slug: articles.slug, featured: articles.featured })
    .from(articles)
    .where(eq(articles.id, id))
    .limit(1);
  if (!rows[0]) redirect("/admin/articles?error=missing");

  await db.update(articles).set({ featured: !rows[0].featured, updatedAt: new Date() }).where(eq(articles.id, id));
  revalidateArticle(rows[0].slug);
  redirect("/admin/articles?featured=1");
}
