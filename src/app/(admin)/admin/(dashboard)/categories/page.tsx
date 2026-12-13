import type { Metadata } from "next";
import Link from "next/link";
import { FolderTree, Plus, Save, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminCategories } from "@/lib/admin/queries";
import { AdminNotice, AdminPageHeader } from "@/components/admin/ui";
import { AdminStateForm } from "@/components/admin/state-form";
import { AdminSubmitButton } from "@/components/admin/submit-button";
import { Field } from "@/components/admin/field";
import { DeleteForm } from "@/components/admin/delete-form";
import { saveCategory, deleteCategory } from "@/actions/admin-taxonomy";

export const metadata: Metadata = { title: "Categories" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminCategoriesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const categories = await getAdminCategories();

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Categories"
        description="Categories are the permanent shelves of the archive. Each one has a Bangla and an English name and appears in the public archive filter."
      />

      {query.saved ? <AdminNotice status="success">The category was saved.</AdminNotice> : null}
      {query.deleted ? <AdminNotice status="success">The category was deleted. Its articles were kept without a category.</AdminNotice> : null}
      {query.error ? <AdminNotice status="error">That action could not be completed.</AdminNotice> : null}

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="admin-card xl:col-span-7">
          <div className="admin-card-header">
            <div>
              <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                Structure
              </p>
              <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">All categories</h2>
            </div>
            <span className="font-ui text-[0.64rem] text-[#8a8170]">{categories.length} total</span>
          </div>

          {categories.length ? (
            <ul className="divide-y divide-[#e7dece]">
              {categories.map((category) => (
                <li key={category.id}>
                  <details className="group">
                    <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-4 hover:bg-[#f7f2e7] sm:px-5">
                      <span className="flex min-w-0 items-center gap-3">
                        <FolderTree className="h-4 w-4 shrink-0 text-[#a39a89]" strokeWidth={1.5} />
                        <span className="min-w-0">
                          <span className="block font-heading text-[1.05rem] text-[#1b1a16]">
                            {category.nameBn}
                            <span className="ml-2 font-ui text-[0.68rem] text-[#8a8170]">{category.nameEn}</span>
                          </span>
                          <span className="mt-0.5 block truncate font-ui text-[0.62rem] text-[#a39a89]">
                            /{category.slug} · {category.articleCount} article{category.articleCount === 1 ? "" : "s"}
                          </span>
                        </span>
                      </span>
                      <span className="font-ui text-[0.62rem] uppercase tracking-[0.1em] text-[#8a8170] group-open:hidden">
                        Edit
                      </span>
                    </summary>

                    <div className="border-t border-[#e7dece] bg-[#fbf8f1] px-4 py-5 sm:px-5">
                      <AdminStateForm action={saveCategory} className="space-y-4">
                        <input type="hidden" name="id" value={category.id} />
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Slug" htmlFor={`slug-${category.id}`}>
                            <input
                              id={`slug-${category.id}`}
                              name="slug"
                              defaultValue={category.slug}
                              className="admin-input font-mono text-[0.78rem]"
                            />
                          </Field>
                          <Field label="Sort order" htmlFor={`sort-${category.id}`}>
                            <input
                              id={`sort-${category.id}`}
                              name="sortOrder"
                              type="number"
                              defaultValue={category.sortOrder}
                              className="admin-input"
                            />
                          </Field>
                          <Field label="Name — Bangla" htmlFor={`bn-${category.id}`}>
                            <input
                              id={`bn-${category.id}`}
                              name="nameBn"
                              defaultValue={category.nameBn}
                              className="admin-input admin-input-bn"
                            />
                          </Field>
                          <Field label="Name — English" htmlFor={`en-${category.id}`}>
                            <input
                              id={`en-${category.id}`}
                              name="nameEn"
                              defaultValue={category.nameEn}
                              className="admin-input"
                            />
                          </Field>
                        </div>
                        <Field label="Description — Bangla" htmlFor={`dbn-${category.id}`}>
                          <textarea
                            id={`dbn-${category.id}`}
                            name="descriptionBn"
                            defaultValue={category.descriptionBn ?? ""}
                            rows={2}
                            className="admin-textarea admin-textarea-bn"
                          />
                        </Field>
                        <Field label="Description — English" htmlFor={`den-${category.id}`}>
                          <textarea
                            id={`den-${category.id}`}
                            name="descriptionEn"
                            defaultValue={category.descriptionEn ?? ""}
                            rows={2}
                            className="admin-textarea"
                          />
                        </Field>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <AdminSubmitButton className="admin-btn-sm" pendingLabel="Saving…">
                            <Save className="h-3.5 w-3.5" /> Save category
                          </AdminSubmitButton>
                        </div>
                      </AdminStateForm>
                      <div className="mt-3 flex justify-end border-t border-[#e7dece] pt-3">
                        <DeleteForm
                          action={deleteCategory}
                          id={category.id}
                          label="Delete category"
                          buttonClassName="admin-btn-sm"
                          confirmText={`Delete “${category.nameBn}”? Its articles will remain, without a category.`}
                        />
                      </div>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center font-ui text-[0.8rem] text-[#8a8170]">
              No categories yet. Create the first one on the right.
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
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Create a category</h2>
              </div>
              <Plus className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="p-4 sm:p-5">
              <AdminStateForm action={saveCategory} className="space-y-4">
                <Field label="Slug" htmlFor="new-category-slug" hint="For example: probondho">
                  <input id="new-category-slug" name="slug" className="admin-input font-mono text-[0.78rem]" />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name — Bangla" htmlFor="new-category-bn">
                    <input id="new-category-bn" name="nameBn" className="admin-input admin-input-bn" />
                  </Field>
                  <Field label="Name — English" htmlFor="new-category-en">
                    <input id="new-category-en" name="nameEn" className="admin-input" />
                  </Field>
                </div>
                <Field label="Description — Bangla" htmlFor="new-category-dbn">
                  <textarea id="new-category-dbn" name="descriptionBn" rows={2} className="admin-textarea admin-textarea-bn" />
                </Field>
                <Field label="Description — English" htmlFor="new-category-den">
                  <textarea id="new-category-den" name="descriptionEn" rows={2} className="admin-textarea" />
                </Field>
                <Field label="Sort order" htmlFor="new-category-sort">
                  <input id="new-category-sort" name="sortOrder" type="number" defaultValue={0} className="admin-input" />
                </Field>
                <AdminSubmitButton pendingLabel="Creating…">
                  <Plus className="h-4 w-4" /> Create category
                </AdminSubmitButton>
              </AdminStateForm>
            </div>
          </div>

          <div className="mt-4 border border-[#d8ccb9] bg-[#f7f2e7] p-4">
            <p className="font-ui text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-[#6d6658]">
              Deleting is not archiving
            </p>
            <p className="mt-2 font-ui text-[0.68rem] leading-relaxed text-[#6d6658]">
              A deleted category is removed permanently. Articles assigned to it stay in the archive but lose their
              category label. Rename or re-slug a category instead whenever possible.
            </p>
          </div>
        </section>
      </div>

      <p className="mt-6 font-ui text-[0.62rem] text-[#8a8170]">
        Tags are managed separately on the{" "}
        <Link href="/admin/tags" className="admin-link">
          tags page
        </Link>
        .
      </p>
    </>
  );
}
