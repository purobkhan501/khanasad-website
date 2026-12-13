import type { Metadata } from "next";
import { Save, Settings as SettingsIcon } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminPageHeader, AdminNotice } from "@/components/admin/ui";
import { AdminStateForm } from "@/components/admin/state-form";
import { AdminSubmitButton } from "@/components/admin/submit-button";
import { CheckboxField, Field } from "@/components/admin/field";
import { ImageField } from "@/components/admin/image-field";
import { saveSettings } from "@/actions/admin-site";

export const metadata: Metadata = { title: "Site settings" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminSettingsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const settings = await getSiteSettings();

  return (
    <>
      <AdminPageHeader
        eyebrow="Site"
        title="Site settings"
        description="Names, homepage copy, the archive notice, newsletter panel and search metadata. Changes appear on both language versions immediately."
        actions={<SettingsIcon className="h-5 w-5 text-[#a39a89]" strokeWidth={1.5} />}
      />

      {query.saved ? <AdminNotice status="success">The site settings were saved.</AdminNotice> : null}
      <p className="mb-5 font-ui text-[0.62rem] text-[#8a8170]">Last updated {formatShortDate(settings.updatedAt, "en")}.</p>

      <AdminStateForm action={saveSettings}>
        <div className="space-y-6">
          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Identity
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Name & tagline</h2>
              </div>
            </div>
            <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
              <Field label="Site name — Bangla" htmlFor="siteNameBn">
                <input id="siteNameBn" name="siteNameBn" defaultValue={settings.siteNameBn} className="admin-input admin-input-bn" />
              </Field>
              <Field label="Site name — English" htmlFor="siteNameEn">
                <input id="siteNameEn" name="siteNameEn" defaultValue={settings.siteNameEn} className="admin-input" />
              </Field>
              <Field label="Tagline — Bangla" htmlFor="taglineBn">
                <input id="taglineBn" name="taglineBn" defaultValue={settings.taglineBn ?? ""} className="admin-input admin-input-bn" />
              </Field>
              <Field label="Tagline — English" htmlFor="taglineEn">
                <input id="taglineEn" name="taglineEn" defaultValue={settings.taglineEn ?? ""} className="admin-input" />
              </Field>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Homepage
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Introduction & statement</h2>
              </div>
            </div>
            <div className="space-y-5 p-4 sm:p-5">
              <div className="grid gap-5 lg:grid-cols-2">
                <Field label="Hero introduction — Bangla" htmlFor="heroIntroBn">
                  <textarea id="heroIntroBn" name="heroIntroBn" defaultValue={settings.heroIntroBn ?? ""} rows={4} className="admin-textarea admin-textarea-bn" />
                </Field>
                <Field label="Hero introduction — English" htmlFor="heroIntroEn">
                  <textarea id="heroIntroEn" name="heroIntroEn" defaultValue={settings.heroIntroEn ?? ""} rows={4} className="admin-textarea" />
                </Field>
                <Field label="Statement — Bangla" htmlFor="statementBn">
                  <textarea id="statementBn" name="statementBn" defaultValue={settings.statementBn ?? ""} rows={3} className="admin-textarea admin-textarea-bn" />
                </Field>
                <Field label="Statement — English" htmlFor="statementEn">
                  <textarea id="statementEn" name="statementEn" defaultValue={settings.statementEn ?? ""} rows={3} className="admin-textarea" />
                </Field>
                <Field label="Statement attribution — Bangla" htmlFor="statementAttributionBn">
                  <input id="statementAttributionBn" name="statementAttributionBn" defaultValue={settings.statementAttributionBn ?? ""} className="admin-input admin-input-bn" />
                </Field>
                <Field label="Statement attribution — English" htmlFor="statementAttributionEn">
                  <input id="statementAttributionEn" name="statementAttributionEn" defaultValue={settings.statementAttributionEn ?? ""} className="admin-input" />
                </Field>
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Announcement
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Archive notice</h2>
              </div>
            </div>
            <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
              <Field label="Notice — Bangla" htmlFor="archiveNoticeBn">
                <input id="archiveNoticeBn" name="archiveNoticeBn" defaultValue={settings.archiveNoticeBn ?? ""} className="admin-input admin-input-bn" />
              </Field>
              <Field label="Notice — English" htmlFor="archiveNoticeEn">
                <input id="archiveNoticeEn" name="archiveNoticeEn" defaultValue={settings.archiveNoticeEn ?? ""} className="admin-input" />
              </Field>
            </div>
            <div className="border-t border-[#e3d9c8] p-4 sm:p-5">
              <CheckboxField
                name="showArchiveNotice"
                label="Show the archive notice on the public site"
                hint="The slim announcement bar appears above the header in both languages."
                defaultChecked={settings.showArchiveNotice}
              />
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Newsletter
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Subscription panel</h2>
              </div>
            </div>
            <div className="space-y-5 p-4 sm:p-5">
              <div className="grid gap-5 lg:grid-cols-2">
                <Field label="Title — Bangla" htmlFor="newsletterTitleBn">
                  <input id="newsletterTitleBn" name="newsletterTitleBn" defaultValue={settings.newsletterTitleBn ?? ""} className="admin-input admin-input-bn" />
                </Field>
                <Field label="Title — English" htmlFor="newsletterTitleEn">
                  <input id="newsletterTitleEn" name="newsletterTitleEn" defaultValue={settings.newsletterTitleEn ?? ""} className="admin-input" />
                </Field>
                <Field label="Text — Bangla" htmlFor="newsletterTextBn">
                  <textarea id="newsletterTextBn" name="newsletterTextBn" defaultValue={settings.newsletterTextBn ?? ""} rows={3} className="admin-textarea admin-textarea-bn" />
                </Field>
                <Field label="Text — English" htmlFor="newsletterTextEn">
                  <textarea id="newsletterTextEn" name="newsletterTextEn" defaultValue={settings.newsletterTextEn ?? ""} rows={3} className="admin-textarea" />
                </Field>
              </div>
              <CheckboxField
                name="showNewsletter"
                label="Show the newsletter form on the public site"
                hint="The form stores addresses in the subscribers table. There is no automatic mailing until an email provider is connected."
                defaultChecked={settings.showNewsletter}
              />
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Search & sharing
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">SEO, footer & contact</h2>
              </div>
            </div>
            <div className="space-y-5 p-4 sm:p-5">
              <div className="grid gap-5 lg:grid-cols-2">
                <Field label="Default SEO title — Bangla" htmlFor="seoTitleBn" hint="Up to 70 characters.">
                  <input id="seoTitleBn" name="seoTitleBn" defaultValue={settings.seoTitleBn ?? ""} className="admin-input admin-input-bn" />
                </Field>
                <Field label="Default SEO title — English" htmlFor="seoTitleEn">
                  <input id="seoTitleEn" name="seoTitleEn" defaultValue={settings.seoTitleEn ?? ""} className="admin-input" />
                </Field>
                <Field label="Default SEO description — Bangla" htmlFor="seoDescriptionBn" hint="Up to 180 characters.">
                  <textarea id="seoDescriptionBn" name="seoDescriptionBn" defaultValue={settings.seoDescriptionBn ?? ""} rows={3} className="admin-textarea admin-textarea-bn" />
                </Field>
                <Field label="Default SEO description — English" htmlFor="seoDescriptionEn">
                  <textarea id="seoDescriptionEn" name="seoDescriptionEn" defaultValue={settings.seoDescriptionEn ?? ""} rows={3} className="admin-textarea" />
                </Field>
                <Field label="Footer note — Bangla" htmlFor="footerNoteBn">
                  <textarea id="footerNoteBn" name="footerNoteBn" defaultValue={settings.footerNoteBn ?? ""} rows={2} className="admin-textarea admin-textarea-bn" />
                </Field>
                <Field label="Footer note — English" htmlFor="footerNoteEn">
                  <textarea id="footerNoteEn" name="footerNoteEn" defaultValue={settings.footerNoteEn ?? ""} rows={2} className="admin-textarea" />
                </Field>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <Field label="Public contact email" htmlFor="contactEmail" hint="Leave empty until an address is verified. The contact form still stores messages.">
                  <input id="contactEmail" name="contactEmail" type="email" defaultValue={settings.contactEmail ?? ""} className="admin-input" />
                </Field>
                <ImageField
                  name="ogImage"
                  label="Default sharing image (Open Graph)"
                  defaultValue={settings.ogImage}
                  aspect="video"
                  hint="1200×630 is ideal. Used when a page has no cover image."
                />
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d8ccb9] pt-5">
          <p className="font-ui text-[0.64rem] text-[#8a8170]">
            Public pages, the sitemap and RSS are refreshed after saving.
          </p>
          <AdminSubmitButton pendingLabel="Saving settings…">
            <Save className="h-4 w-4" /> Save settings
          </AdminSubmitButton>
        </div>
      </AdminStateForm>
    </>
  );
}
