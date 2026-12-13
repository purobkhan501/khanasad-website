import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Save, Tags } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminTags } from "@/lib/admin/queries";
import { AdminNotice, AdminPageHeader } from "@/components/admin/ui";
import { AdminStateForm } from "@/components/admin/state-form";
import { AdminSubmitButton } from "@/components/admin/submit-button";
import { Field } from "@/components/admin/field";
import { DeleteForm } from "@/components/admin/delete-form";
import { saveTag, deleteTag } from "@/actions/admin-taxonomy";

export const metadata: Metadata = { title: "Tags" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminTagsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const tags = await getAdminTags();

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Tags"
        description="Tags connect writing across categories. They appear beneath articles and in the archive filters."
      />

      {query.saved ? <AdminNotice status="success">The tag was saved.</AdminNotice> : null}
      {query.deleted ? <AdminNotice status="success">The tag was deleted.</AdminNotice> : null}
      {query.error ? <AdminNotice status="error">That action could not be completed.</AdminNotice> : null}

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="admin-card xl:col-span-7">
          <div className="admin-card-header">
            <div>
              <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                Index
              </p>
              <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">All tags</h2>
            </div>
            <span className="font-ui text-[0.64rem] text-[#8a8170]">{tags.length} total</span>
          </div>

          {tags.length ? (
            <ul className="divide-y divide-[#e7dece]">
              {tags.map((tag) => (
                <li key={tag.id}>
                  <details className="group">
                    <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#f7f2e7] sm:px-5">
                      <span className="flex min-w-0 items-center gap-3">
                        <Tags className="h-3.5 w-3.5 shrink-0 text-[#a39a89]" strokeWidth={1.5} />
                        <span className="min-w-0">
                          <span className="block font-ui text-[0.82rem] font-medium text-[#1b1a16]">
                            {tag.nameBn}
                            <span className="ml-2 font-normal text-[#8a8170]">{tag.nameEn}</span>
                          </span>
                          <span className="mt-0.5 block font-ui text-[0.6rem] text-[#a39a89]">
                            /{tag.slug} · used by {tag.articleCount} article{tag.articleCount === 1 ? "" : "s"}
                          </span>
                        </span>
                      </span>
                      <span className="font-ui text-[0.6rem] uppercase tracking-[0.1em] text-[#8a8170] group-open:hidden">
                        Edit
                      </span>
                    </summary>
                    <div className="border-t border-[#e7dece] bg-[#fbf8f1] px-4 py-4 sm:px-5">
                      <AdminStateForm action={saveTag} className="space-y-4">
                        <input type="hidden" name="id" value={tag.id} />
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Slug" htmlFor={`slug-${tag.id}`}>
                            <input
                              id={`slug-${tag.id}`}
                              name="slug"
                              defaultValue={tag.slug}
                              className="admin-input font-mono text-[0.78rem]"
                            />
                          </Field>
                          <Field label="Bangla" htmlFor={`bn-${tag.id}`}>
                            <input
                              id={`bn-${tag.id}`}
                              name="nameBn"
                              defaultValue={tag.nameBn}
                              className="admin-input admin-input-bn"
                            />
                          </Field>
                          <Field label="English" htmlFor={`en-${tag.id}`}>
                            <input
                              id={`en-${tag.id}`}
                              name="nameEn"
                              defaultValue={tag.nameEn}
                              className="admin-input"
                            />
                          </Field>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <AdminSubmitButton className="admin-btn-sm" pendingLabel="Saving…">
                            <Save className="h-3.5 w-3.5" /> Save tag
                          </AdminSubmitButton>
                        </div>
                      </AdminStateForm>
                      <div className="mt-3 flex justify-end border-t border-[#e7dece] pt-3">
                        <DeleteForm
                          action={deleteTag}
                          id={tag.id}
                          label="Delete tag"
                          buttonClassName="admin-btn-sm"
                          confirmText={`Delete the tag “${tag.nameBn}”? It will be removed from ${tag.articleCount} article(s).`}
                        />
                      </div>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center font-ui text-[0.8rem] text-[#8a8170]">
              No tags yet. Create the first one on the right.
            </p>
          )}
        </section>

        <section className="xl:col-span-5">
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Add new
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Create a tag</h2>
              </div>
              <Plus className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="p-4 sm:p-5">
              <AdminStateForm action={saveTag} className="space-y-4">
                <Field label="Slug" htmlFor="new-tag-slug" hint="For example: pathok">
                  <input id="new-tag-slug" name="slug" className="admin-input font-mono text-[0.78rem]" />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name — Bangla" htmlFor="new-tag-bn">
                    <input id="new-tag-bn" name="nameBn" className="admin-input admin-input-bn" />
                  </Field>
                  <Field label="Name — English" htmlFor="new-tag-en">
                    <input id="new-tag-en" name="nameEn" className="admin-input" />
                  </Field>
                </div>
                <AdminSubmitButton pendingLabel="Creating…">
                  <Plus className="h-4 w-4" /> Create tag
                </AdminSubmitButton>
              </AdminStateForm>
            </div>
          </div>

          <div className="mt-4 border border-[#d8ccb9] bg-[#f7f2e7] p-4">
            <p className="font-ui text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-[#6d6658]">
              A small, steady vocabulary
            </p>
            <p className="mt-2 font-ui text-[0.68rem] leading-relaxed text-[#6d6658]">
              Prefer a handful of meaningful tags over dozens of one-off ones. The public archive only lists tags that
              are attached to at least one published article.
            </p>
          </div>

          <p className="mt-4 font-ui text-[0.62rem] text-[#8a8170]">
            Looking for categories?{" "}
            <Link href="/admin/categories" className="admin-link">
              Manage categories
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
