import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Save, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getProfile } from "@/lib/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminPageHeader, AdminNotice } from "@/components/admin/ui";
import { AdminStateForm } from "@/components/admin/state-form";
import { AdminSubmitButton } from "@/components/admin/submit-button";
import { Field } from "@/components/admin/field";
import { ImageField } from "@/components/admin/image-field";
import { saveProfile } from "@/actions/admin-site";

export const metadata: Metadata = { title: "Author profile" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminProfilePage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const profile = await getProfile();

  return (
    <>
      <AdminPageHeader
        eyebrow="Site"
        title="Author profile"
        description="The identity, biography and portrait used across the public site. Leave uncertain sections empty; they are hidden rather than filled with guesses."
        actions={
          <Link href="/bn/about" target="_blank" className="admin-btn admin-btn-secondary">
            <ExternalLink className="h-4 w-4" /> Public about page
          </Link>
        }
      />

      {query.saved ? <AdminNotice status="success">The profile was saved.</AdminNotice> : null}
      <p className="mb-5 font-ui text-[0.62rem] text-[#8a8170]">
        Last updated {formatShortDate(profile.updatedAt, "en")}. Empty fields are omitted from the public biography.
      </p>

      <AdminStateForm action={saveProfile}>
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-8">
            <section className="admin-card">
              <div className="admin-card-header">
                <div>
                  <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                    Identity
                  </p>
                  <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Names & introduction</h2>
                </div>
              </div>
              <div className="space-y-5 p-4 sm:p-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Name — Bangla" htmlFor="nameBn">
                    <input id="nameBn" name="nameBn" defaultValue={profile.nameBn} className="admin-input admin-input-bn" />
                  </Field>
                  <Field label="Name — English" htmlFor="nameEn">
                    <input id="nameEn" name="nameEn" defaultValue={profile.nameEn} className="admin-input" />
                  </Field>
                  <Field label="Identity — Bangla" htmlFor="identityBn" hint="For example: লেখক · প্রবন্ধকার">
                    <input id="identityBn" name="identityBn" defaultValue={profile.identityBn ?? ""} className="admin-input admin-input-bn" />
                  </Field>
                  <Field label="Identity — English" htmlFor="identityEn">
                    <input id="identityEn" name="identityEn" defaultValue={profile.identityEn ?? ""} className="admin-input" />
                  </Field>
                  <Field label="Location — Bangla" htmlFor="locationBn">
                    <input id="locationBn" name="locationBn" defaultValue={profile.locationBn ?? ""} className="admin-input admin-input-bn" />
                  </Field>
                  <Field label="Location — English" htmlFor="locationEn">
                    <input id="locationEn" name="locationEn" defaultValue={profile.locationEn ?? ""} className="admin-input" />
                  </Field>
                </div>

                <Field label="Introduction — Bangla" htmlFor="introBn" hint="One or two sentences, shown near the top of the about page.">
                  <textarea id="introBn" name="introBn" defaultValue={profile.introBn ?? ""} rows={3} className="admin-textarea admin-textarea-bn" />
                </Field>
                <Field label="Introduction — English" htmlFor="introEn">
                  <textarea id="introEn" name="introEn" defaultValue={profile.introEn ?? ""} rows={3} className="admin-textarea" />
                </Field>
                <Field label="Biography — Bangla" htmlFor="bioBn" hint="Only verified biography. Do not infer education, career or family details.">
                  <textarea id="bioBn" name="bioBn" defaultValue={profile.bioBn ?? ""} rows={5} className="admin-textarea admin-textarea-bn" />
                </Field>
                <Field label="Biography — English" htmlFor="bioEn">
                  <textarea id="bioEn" name="bioEn" defaultValue={profile.bioEn ?? ""} rows={5} className="admin-textarea" />
                </Field>
              </div>
            </section>

            <section className="admin-card">
              <div className="admin-card-header">
                <div>
                  <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                    Longer sections
                  </p>
                  <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Journey, thought & background</h2>
                </div>
              </div>
              <div className="space-y-5 p-4 sm:p-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Journey — Bangla" htmlFor="journeyBn">
                    <textarea id="journeyBn" name="journeyBn" defaultValue={profile.journeyBn ?? ""} rows={5} className="admin-textarea admin-textarea-bn" />
                  </Field>
                  <Field label="Journey — English" htmlFor="journeyEn">
                    <textarea id="journeyEn" name="journeyEn" defaultValue={profile.journeyEn ?? ""} rows={5} className="admin-textarea" />
                  </Field>
                  <Field label="Philosophy — Bangla" htmlFor="philosophyBn">
                    <textarea id="philosophyBn" name="philosophyBn" defaultValue={profile.philosophyBn ?? ""} rows={5} className="admin-textarea admin-textarea-bn" />
                  </Field>
                  <Field label="Philosophy — English" htmlFor="philosophyEn">
                    <textarea id="philosophyEn" name="philosophyEn" defaultValue={profile.philosophyEn ?? ""} rows={5} className="admin-textarea" />
                  </Field>
                  <Field label="Background — Bangla" htmlFor="backgroundBn">
                    <textarea id="backgroundBn" name="backgroundBn" defaultValue={profile.backgroundBn ?? ""} rows={5} className="admin-textarea admin-textarea-bn" />
                  </Field>
                  <Field label="Background — English" htmlFor="backgroundEn">
                    <textarea id="backgroundEn" name="backgroundEn" defaultValue={profile.backgroundEn ?? ""} rows={5} className="admin-textarea" />
                  </Field>
                </div>
                <Field
                  label="Publications note — Bangla"
                  htmlFor="publicationsBn"
                  hint="A prose note about editions, columns or collections. Individual books are managed under Books."
                >
                  <textarea id="publicationsBn" name="publicationsBn" defaultValue={profile.publicationsBn ?? ""} rows={4} className="admin-textarea admin-textarea-bn" />
                </Field>
                <Field label="Publications note — English" htmlFor="publicationsEn">
                  <textarea id="publicationsEn" name="publicationsEn" defaultValue={profile.publicationsEn ?? ""} rows={4} className="admin-textarea" />
                </Field>
              </div>
            </section>
          </div>

          <div className="space-y-6 xl:col-span-4">
            <section className="admin-card">
              <div className="admin-card-header">
                <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Portrait</h2>
              </div>
              <div className="space-y-4 p-4 sm:p-5">
                <ImageField
                  name="portraitImage"
                  label="Portrait image"
                  defaultValue={profile.portraitImage}
                  aspect="portrait"
                  hint="Only a verified photograph of the author, supplied or approved by the family. Never use a stock or AI-generated face."
                />
                <Field label="Caption — Bangla" htmlFor="portraitCaptionBn">
                  <input id="portraitCaptionBn" name="portraitCaptionBn" defaultValue={profile.portraitCaptionBn ?? ""} className="admin-input admin-input-bn" />
                </Field>
                <Field label="Caption — English" htmlFor="portraitCaptionEn">
                  <input id="portraitCaptionEn" name="portraitCaptionEn" defaultValue={profile.portraitCaptionEn ?? ""} className="admin-input" />
                </Field>
              </div>
            </section>

            <section className="admin-card">
              <div className="admin-card-header">
                <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Contact</h2>
              </div>
              <div className="space-y-4 p-4 sm:p-5">
                <Field label="Public email" htmlFor="email" hint="Shown on the about page. Leave empty if no address has been verified.">
                  <input id="email" name="email" type="email" defaultValue={profile.email ?? ""} className="admin-input" />
                </Field>
                <AdminSubmitButton className="w-full" pendingLabel="Saving profile…">
                  <Save className="h-4 w-4" /> Save profile
                </AdminSubmitButton>
              </div>
            </section>

            <div className="flex items-start gap-2.5 border border-[#d8ccb9] bg-[#f7f2e7] p-4">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8a8170]" strokeWidth={1.5} />
              <p className="font-ui text-[0.66rem] leading-relaxed text-[#6d6658]">
                The public biography states only what is written here. If a fact cannot be verified, leave the field
                empty and let the archive show an honest omission.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#d8ccb9] pt-5">
          <AdminSubmitButton pendingLabel="Saving profile…">
            <Save className="h-4 w-4" /> Save profile
          </AdminSubmitButton>
        </div>
      </AdminStateForm>
    </>
  );
}
