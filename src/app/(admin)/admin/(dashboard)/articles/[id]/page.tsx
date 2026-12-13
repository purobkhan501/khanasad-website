import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminArticle, getAdminCategories, getAdminTags } from "@/lib/admin/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminNotice, AdminPageHeader, StatusBadge } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { ArticleForm, type ArticleFormInitial } from "@/components/admin/article-form";
import { deleteArticle } from "@/actions/admin-articles";

export const metadata: Metadata = { title: "Edit article" };
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function localInput(date: Date | null): string {
  if (!date) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  await requireUser();
  const { id } = await params;
  const query = await searchParams;

  const [detail, categories, tags] = await Promise.all([
    getAdminArticle(id),
    getAdminCategories(),
    getAdminTags(),
  ]);
  if (!detail) notFound();

  const { article, translations, tagIds } = detail;
  const bn = translations.bn;
  const en = translations.en;

  const initial: ArticleFormInitial = {
    id: article.id,
    slug: article.slug,
    status: article.status,
    publishedAt: localInput(article.publishedAt),
    categoryId: article.categoryId ?? "",
    featured: article.featured,
    allowComments: article.allowComments,
    isPlaceholder: article.isPlaceholder,
    coverImage: article.coverImage ?? "",
    coverAltBn: article.coverAltBn ?? "",
    coverAltEn: article.coverAltEn ?? "",
    coverCredit: article.coverCredit ?? "",
    coverCreditUrl: article.coverCreditUrl ?? "",
    sourceUrl: article.sourceUrl ?? "",
    sourceLabel: article.sourceLabel ?? "",
    tagIds,
    bn: {
      title: bn?.title ?? "",
      subtitle: bn?.subtitle ?? "",
      excerpt: bn?.excerpt ?? "",
      content: bn?.content ?? "",
      byline: bn?.byline ?? "",
      seoTitle: bn?.seoTitle ?? "",
      seoDescription: bn?.seoDescription ?? "",
      published: bn?.published ?? true,
    },
    en: {
      title: en?.title ?? "",
      subtitle: en?.subtitle ?? "",
      excerpt: en?.excerpt ?? "",
      content: en?.content ?? "",
      byline: en?.byline ?? "",
      seoTitle: en?.seoTitle ?? "",
      seoDescription: en?.seoDescription ?? "",
      published: en?.published ?? true,
    },
  };

  const showPublic = article.status === "PUBLISHED" && article.publishedAt && article.publishedAt <= new Date();

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title={bn?.title || en?.title || article.slug}
        description={`Slug: /${article.slug} · Updated ${formatShortDate(article.updatedAt, "en")}`}
        actions={
          <>
            <StatusBadge status={article.status} />
            {article.featured ? <span className="admin-badge admin-badge-amber">Featured</span> : null}
            <Link href="/admin/articles" className="admin-btn admin-btn-secondary">
              <ArrowLeft className="h-4 w-4" /> All articles
            </Link>
            {showPublic ? (
              <Link href={`/bn/writings/${article.slug}`} target="_blank" className="admin-btn admin-btn-secondary">
                <ExternalLink className="h-4 w-4" /> View
              </Link>
            ) : null}
            <DeleteForm
              action={deleteArticle}
              id={article.id}
              label="Delete"
              confirmText={`Delete “${bn?.title || en?.title || article.slug}”? This permanently removes its translations, tags and comments.`}
            />
          </>
        }
      />

      {query.saved ? <AdminNotice status="success">The article was saved.</AdminNotice> : null}
      {query.created ? <AdminNotice status="success">The article was created.</AdminNotice> : null}

      <ArticleForm
        initial={initial}
        publicSlug={showPublic ? article.slug : null}
        categories={categories.map((category) => ({
          id: category.id,
          nameBn: category.nameBn,
          nameEn: category.nameEn,
        }))}
        tags={tags.map((tag) => ({ id: tag.id, nameBn: tag.nameBn, nameEn: tag.nameEn }))}
      />
    </>
  );
}
