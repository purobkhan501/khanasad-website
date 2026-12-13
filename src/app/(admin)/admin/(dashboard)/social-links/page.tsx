import type { Metadata } from "next";
import { ExternalLink, Link2, Plus, Save, Share2 } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminSocialLinks } from "@/lib/admin/queries";
import { AdminPageHeader, AdminNotice } from "@/components/admin/ui";
import { AdminStateForm } from "@/components/admin/state-form";
import { AdminSubmitButton } from "@/components/admin/submit-button";
import { CheckboxField, Field } from "@/components/admin/field";
import { DeleteForm } from "@/components/admin/delete-form";
import { saveSocialLink, deleteSocialLink } from "@/actions/admin-site";

export const metadata: Metadata = { title: "Social links" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const PLATFORMS = ["facebook", "x", "instagram", "youtube", "linkedin", "website", "email", "other"];

export default async function AdminSocialLinksPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const links = await getAdminSocialLinks();

  return (
    <>
      <AdminPageHeader
        eyebrow="Site"
        title="Social links"
        description="Only verified, public profiles. The Facebook page shared by the family is the only confirmed account in the initial archive; add others only when the owner confirms them."
      />

      {query.saved ? <AdminNotice status="success">The social link was saved.</AdminNotice> : null}
      {query.deleted ? <AdminNotice status="success">The social link was deleted.</AdminNotice> : null}
      {query.error ? <AdminNotice status="error">That action could not be completed.</AdminNotice> : null}

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="admin-card xl:col-span-7">
          <div className="admin-card-header">
            <div>
              <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                Public profiles
              </p>
              <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Linked accounts</h2>
            </div>
            <span className="font-ui text-[0.64rem] text-[#8a8170]">{links.length} total</span>
          </div>

          {links.length ? (
            <ul className="divide-y divide-[#e7dece]">
              {links.map((link) => (
                <li key={link.id}>
                  <details className="group">
                    <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-4 hover:bg-[#f7f2e7] sm:px-5">
                      <span className="flex min-w-0 items-center gap-3">
                        <Link2 className="h-4 w-4 shrink-0 text-[#a39a89]" strokeWidth={1.5} />
                        <span className="min-w-0">
                          <span className="block font-ui text-[0.82rem] font-medium text-[#1b1a16]">
                            {link.label}
                            <span className="ml-2 font-normal uppercase tracking-[0.08em] text-[#8a8170]">
                              {link.platform}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate font-ui text-[0.62rem] text-[#a39a89]">{link.url}</span>
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={link.visible ? "admin-badge admin-badge-green" : "admin-badge"}>
                          {link.visible ? "Visible" : "Hidden"}
                        </span>
                        <span className="font-ui text-[0.6rem] uppercase tracking-[0.1em] text-[#8a8170] group-open:hidden">
                          Edit
                        </span>
                      </span>
                    </summary>

                    <div className="border-t border-[#e7dece] bg-[#fbf8f1] px-4 py-4 sm:px-5">
                      <AdminStateForm action={saveSocialLink} className="space-y-4">
                        <input type="hidden" name="id" value={link.id} />
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Platform" htmlFor={`platform-${link.id}`}>
                            <select id={`platform-${link.id}`} name="platform" defaultValue={link.platform} className="admin-select">
                              {PLATFORMS.map((platform) => (
                                <option key={platform} value={platform}>
                                  {platform}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <Field label="Label" htmlFor={`label-${link.id}`}>
                            <input id={`label-${link.id}`} name="label" defaultValue={link.label} className="admin-input" />
                          </Field>
                        </div>
                        <Field label="URL" htmlFor={`url-${link.id}`}>
                          <input id={`url-${link.id}`} name="url" defaultValue={link.url} className="admin-input font-mono text-[0.76rem]" />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Sort order" htmlFor={`sort-${link.id}`}>
                            <input id={`sort-${link.id}`} name="sortOrder" type="number" defaultValue={link.sortOrder} className="admin-input" />
                          </Field>
                          <div className="flex items-end pb-1">
                            <CheckboxField name="visible" label="Visible on the public site" defaultChecked={link.visible} />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <AdminSubmitButton className="admin-btn-sm" pendingLabel="Saving…">
                            <Save className="h-3.5 w-3.5" /> Save link
                          </AdminSubmitButton>
                          <a href={link.url} target="_blank" rel="noopener noreferrer" className="admin-link font-ui text-[0.68rem]">
                            Open profile <ExternalLink className="inline h-3 w-3" />
                          </a>
                        </div>
                      </AdminStateForm>
                      <div className="mt-3 flex justify-end border-t border-[#e7dece] pt-3">
                        <DeleteForm
                          action={deleteSocialLink}
                          id={link.id}
                          label="Delete link"
                          confirmText={`Delete the ${link.label} link?`}
                        />
                      </div>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center font-ui text-[0.8rem] text-[#8a8170]">
              No social links yet. Add a verified profile on the right.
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
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Link a profile</h2>
              </div>
              <Share2 className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="p-4 sm:p-5">
              <AdminStateForm action={saveSocialLink} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Platform" htmlFor="new-platform">
                    <select id="new-platform" name="platform" className="admin-select">
                      {PLATFORMS.map((platform) => (
                        <option key={platform} value={platform}>
                          {platform}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Label" htmlFor="new-label" hint="Shown to readers, for example: Facebook">
                    <input id="new-label" name="label" className="admin-input" />
                  </Field>
                </div>
                <Field label="URL" htmlFor="new-url">
                  <input id="new-url" name="url" placeholder="https://…" className="admin-input font-mono text-[0.76rem]" />
                </Field>
                <Field label="Sort order" htmlFor="new-sort">
                  <input id="new-sort" name="sortOrder" type="number" defaultValue={0} className="admin-input" />
                </Field>
                <CheckboxField name="visible" label="Visible on the public site" defaultChecked />
                <AdminSubmitButton pendingLabel="Adding…">
                  <Plus className="h-4 w-4" /> Add link
                </AdminSubmitButton>
              </AdminStateForm>
            </div>
          </div>

          <div className="mt-4 border border-[#d8ccb9] bg-[#f7f2e7] p-4">
            <p className="font-ui text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-[#6d6658]">
              Verify before linking
            </p>
            <p className="mt-2 font-ui text-[0.68rem] leading-relaxed text-[#6d6658]">
              A wrong profile can misrepresent the author. Copy the address from the owner or the platform itself, and
              prefer official pages over fan accounts.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
