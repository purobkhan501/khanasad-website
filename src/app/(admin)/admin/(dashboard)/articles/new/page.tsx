import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminCategories, getAdminTags } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/ui";
import { ArticleForm, type ArticleFormInitial } from "@/components/admin/article-form";

export const metadata: Metadata = { title: "New article" };
export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  await requireUser();
  const [categories, tags] = await Promise.all([getAdminCategories(), getAdminTags()]);

  const initial: ArticleFormInitial = {
    id: null,
    slug: "",
    status: "DRAFT",
    publishedAt: "",
    categoryId: "",
    featured: false,
    allowComments: true,
    isPlaceholder: false,
    coverImage: "",
    coverAltBn: "",
    coverAltEn: "",
    coverCredit: "",
    coverCreditUrl: "",
    sourceUrl: "",
    sourceLabel: "",
    tagIds: [],
    bn: {
      title: "",
      subtitle: "",
      excerpt: "",
      content: "",
      byline: "",
      seoTitle: "",
      seoDescription: "",
      published: true,
    },
    en: {
      title: "",
      subtitle: "",
      excerpt: "",
      content: "",
      byline: "",
      seoTitle: "",
      seoDescription: "",
      published: true,
    },
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="New article"
        description="A record has one slug and up to two independent language versions. Write each version by hand; the archive never translates automatically."
        actions={
          <Link href="/admin/articles" className="admin-btn admin-btn-secondary">
            <ArrowLeft className="h-4 w-4" /> All articles
          </Link>
        }
      />

      <ArticleForm
        initial={initial}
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
