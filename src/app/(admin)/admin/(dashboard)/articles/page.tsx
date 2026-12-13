import type { Metadata } from "next";
import Link from "next/link";
import { Eye, PenLine, Plus, Search, Star, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { listAdminArticles } from "@/lib/admin/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminPageHeader, AdminPagination, AdminNotice, AdminEmptyState, StatusBadge } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { deleteArticle, toggleArticleFeatured } from "@/actions/admin-articles";

export const metadata: Metadata = { title: "Articles" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

export default async function AdminArticlesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const params = await searchParams;
  const page = Math.max(1, Number(one(params.page)) || 1);
  const status = one(params.status);
  const search = one(params.q);

  const { items, total, pages, perPage } = await listAdminArticles({
    page,
    search,
    status: status || undefined,
    perPage: 20,
  });

  const query = (extra: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if (status) next.set("status", status);
    for (const [key, value] of Object.entries(extra)) {
      if (value !== undefined && value !== "") next.set(key, String(value));
    }
    const suffix = next.toString();
    return `/admin/articles${suffix ? `?${suffix}` : ""}`;
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Articles"
        description={`${total} record${total === 1 ? "" : "s"} in the archive. Drafts stay private; scheduled articles appear automatically at their publication time.`}
        actions={
          <Link href="/admin/articles/new" className="admin-btn">
            <Plus className="h-4 w-4" /> New article
          </Link>
        }
      />

      {one(params.deleted) ? <AdminNotice status="success">The article and its translations were deleted.</AdminNotice> : null}
      {one(params.featured) ? <AdminNotice status="success">The featured article was updated.</AdminNotice> : null}
      {one(params.error) ? (
        <AdminNotice status="error">That action could not be completed. The record may no longer exist.</AdminNotice>
      ) : null}

      <section className="admin-card">
        <div className="border-b border-[#e3d9c8] p-4">
          <form method="get" action="/admin/articles" className="flex flex-wrap items-end gap-3">
            <label className="min-w-[14rem] flex-1">
              <span className="admin-label">Search</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a39a89]" />
                <input
                  type="search"
                  name="q"
                  defaultValue={search}
                  placeholder="Title, subtitle or slug"
                  className="admin-input pl-9"
                />
              </div>
            </label>
            <label>
              <span className="admin-label">Status</span>
              <select name="status" defaultValue={status} className="admin-select min-w-[10rem]">
                <option value="">All statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="SCHEDULED">Scheduled</option>
              </select>
            </label>
            <button type="submit" className="admin-btn">
              Filter
            </button>
            {search || status ? (
              <Link href="/admin/articles" className="admin-btn admin-btn-secondary">
                Clear
              </Link>
            ) : null}
          </form>
        </div>

        {items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Languages</th>
                    <th>Status</th>
                    <th>Published</th>
                    <th>Updated</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((article) => (
                    <tr key={article.id}>
                      <td className="max-w-[22rem]">
                        <div className="flex items-start gap-2">
                          {article.featured ? (
                            <Star className="mt-1 h-3.5 w-3.5 shrink-0 fill-[#9a7c4b] text-[#9a7c4b]" />
                          ) : null}
                          <div className="min-w-0">
                            <Link
                              href={`/admin/articles/${article.id}`}
                              className="font-medium text-[#1b1a16] hover:text-[#6e2b2f]"
                            >
                              {article.titleBn || article.titleEn || article.slug}
                            </Link>
                            <p className="mt-0.5 truncate font-ui text-[0.62rem] text-[#a39a89]">/{article.slug}</p>
                            {article.isPlaceholder ? (
                              <span className="mt-1 inline-block admin-badge admin-badge-amber">Editorial note</span>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <span className={article.hasBn ? "admin-badge admin-badge-green" : "admin-badge"}>BN</span>
                          <span className={article.hasEn ? "admin-badge admin-badge-green" : "admin-badge"}>EN</span>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={article.status} />
                      </td>
                      <td className="whitespace-nowrap text-[#8a8170]">
                        {article.publishedAt ? formatShortDate(article.publishedAt, "en") : "—"}
                      </td>
                      <td className="whitespace-nowrap text-[#8a8170]">{formatShortDate(article.updatedAt, "en")}</td>
                      <td className="whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          <form action={toggleArticleFeatured}>
                            <input type="hidden" name="id" value={article.id} />
                            <button
                              type="submit"
                              className="admin-btn admin-btn-secondary admin-btn-sm"
                              title={article.featured ? "Remove from featured" : "Feature on homepage"}
                            >
                              <Star className="h-3.5 w-3.5" />
                            </button>
                          </form>
                          {article.status === "PUBLISHED" ? (
                            <Link
                              href={`/bn/writings/${article.slug}`}
                              target="_blank"
                              className="admin-btn admin-btn-secondary admin-btn-sm"
                              title="View public page"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                          ) : null}
                          <Link href={`/admin/articles/${article.id}`} className="admin-btn admin-btn-secondary admin-btn-sm">
                            <PenLine className="h-3.5 w-3.5" /> Edit
                          </Link>
                          <DeleteForm action={deleteArticle} id={article.id} label="Delete article" confirmText={`Delete “${article.titleBn || article.titleEn || article.slug}”? This also deletes its translations and comments.`}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </DeleteForm>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 pb-4">
              <AdminPagination current={page} pages={pages} hrefFor={(target) => query({ page: target })} />
              <p className="mt-2 font-ui text-[0.6rem] text-[#8a8170]">
                Showing {items.length} of {total} records · {perPage} per page
              </p>
            </div>
          </>
        ) : (
          <div className="p-5">
            <AdminEmptyState
              title={search || status ? "No records match this filter" : "The archive has no articles yet"}
              text={
                search || status
                  ? "Try a different search term or clear the status filter."
                  : "Create the first article record. Nothing is published until you choose Published or Scheduled."
              }
              action={
                <Link href="/admin/articles/new" className="admin-btn admin-btn-sm">
                  <Plus className="h-3.5 w-3.5" /> New article
                </Link>
              }
            />
          </div>
        )}
      </section>
    </>
  );
}
