"use client";

import { useActionState } from "react";
import { AlertCircle, BookOpen, Save } from "lucide-react";
import { saveBook } from "@/actions/admin-books";
import { initialAdminFormState } from "@/lib/admin/types";
import { AdminSubmitButton } from "@/components/admin/submit-button";
import { CheckboxField, Field } from "@/components/admin/field";
import { ImageField } from "@/components/admin/image-field";
import { AdminNotice } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export type BookFormInitial = {
  id: string | null;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  publisherBn: string;
  publisherEn: string;
  year: string;
  purchaseUrl: string;
  coverImage: string;
  featured: boolean;
  sortOrder: string;
};

export function BookForm({ initial }: { initial: BookFormInitial }) {
  const [state, formAction] = useActionState(saveBook, initialAdminFormState);
  const error = (key: string) => state.errors?.[key];

  return (
    <form action={formAction} className="space-y-6">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      {state.status === "error" ? (
        <AdminNotice status="error">
          <p className="font-medium">{state.message ?? "The book could not be saved."}</p>
          {state.errors ? (
            <ul className="mt-2 list-inside list-disc space-y-1">
              {Object.values(state.errors).map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          ) : null}
        </AdminNotice>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Bibliographic record
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Title & description</h2>
              </div>
              <BookOpen className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="space-y-5 p-4 sm:p-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Title — Bangla" htmlFor="titleBn" error={error("titleBn")}>
                  <input id="titleBn" name="titleBn" defaultValue={initial.titleBn} className="admin-input admin-input-bn" />
                </Field>
                <Field label="Title — English" htmlFor="titleEn" error={error("titleEn")}>
                  <input id="titleEn" name="titleEn" defaultValue={initial.titleEn} className="admin-input" />
                </Field>
                <Field label="Subtitle — Bangla" htmlFor="subtitleBn">
                  <input
                    id="subtitleBn"
                    name="subtitleBn"
                    defaultValue={initial.subtitleBn}
                    className="admin-input admin-input-bn"
                  />
                </Field>
                <Field label="Subtitle — English" htmlFor="subtitleEn">
                  <input id="subtitleEn" name="subtitleEn" defaultValue={initial.subtitleEn} className="admin-input" />
                </Field>
              </div>

              <Field label="Description — Bangla" htmlFor="descriptionBn">
                <textarea
                  id="descriptionBn"
                  name="descriptionBn"
                  defaultValue={initial.descriptionBn}
                  rows={5}
                  className="admin-textarea admin-textarea-bn"
                  placeholder="গ্রন্থপরিচয় বা সংক্ষিপ্ত বিবরণ"
                />
              </Field>
              <Field label="Description — English" htmlFor="descriptionEn">
                <textarea
                  id="descriptionEn"
                  name="descriptionEn"
                  defaultValue={initial.descriptionEn}
                  rows={5}
                  className="admin-textarea"
                  placeholder="Synopsis or a short description"
                />
              </Field>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Publication details</h2>
            </div>
            <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
              <Field label="Publisher — Bangla" htmlFor="publisherBn">
                <input
                  id="publisherBn"
                  name="publisherBn"
                  defaultValue={initial.publisherBn}
                  className="admin-input admin-input-bn"
                />
              </Field>
              <Field label="Publisher — English" htmlFor="publisherEn">
                <input
                  id="publisherEn"
                  name="publisherEn"
                  defaultValue={initial.publisherEn}
                  className="admin-input"
                />
              </Field>
              <Field label="Year" htmlFor="year" hint="Four digits, for example 2024." error={error("year")}>
                <input id="year" name="year" type="number" min={1800} max={2100} defaultValue={initial.year} className="admin-input" />
              </Field>
              <Field label="Purchase link" htmlFor="purchaseUrl" error={error("purchaseUrl")}>
                <input
                  id="purchaseUrl"
                  name="purchaseUrl"
                  defaultValue={initial.purchaseUrl}
                  placeholder="https://…"
                  className="admin-input"
                />
              </Field>
            </div>
            <div className="border-t border-[#e3d9c8] p-4 sm:p-5">
              <p className="font-ui text-[0.66rem] leading-relaxed text-[#8a8170]">
                Only enter details that have been verified with a publisher, a physical copy or another reliable
                record. The public books page is empty until a record is added here.
              </p>
            </div>
          </section>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <section className="admin-card">
            <div className="admin-card-header">
              <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Cover</h2>
            </div>
            <div className="space-y-4 p-4 sm:p-5">
              <ImageField
                name="coverImage"
                label="Cover image"
                defaultValue={initial.coverImage}
                error={error("coverImage")}
                aspect="book"
                hint="A photograph or scan of the published cover. Uploading an invented cover is not allowed."
              />
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Ordering</h2>
            </div>
            <div className="space-y-4 p-4 sm:p-5">
              <Field label="Sort order" htmlFor="sortOrder" hint="Lower numbers appear first." error={error("sortOrder")}>
                <input
                  id="sortOrder"
                  name="sortOrder"
                  type="number"
                  defaultValue={initial.sortOrder}
                  className="admin-input"
                />
              </Field>
              <CheckboxField
                name="featured"
                label="Highlight this book"
                hint="Reserved for the most representative title. The public page currently lists by order and year."
                defaultChecked={initial.featured}
              />
              <AdminSubmitButton className="w-full" pendingLabel="Saving book…">
                <Save className="h-4 w-4" /> Save book
              </AdminSubmitButton>
            </div>
          </section>

          <div className="flex items-start gap-2.5 border border-[#d8ccb9] bg-[#f7f2e7] p-4">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8a8170]" strokeWidth={1.5} />
            <p className="font-ui text-[0.66rem] leading-relaxed text-[#6d6658]">
              Remove a record if it cannot be verified. It is better to show an empty shelf than an invented
              bibliography.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end border-t border-[#d8ccb9] pt-5">
        <AdminSubmitButton pendingLabel="Saving book…">
          <Save className="h-4 w-4" /> Save book
        </AdminSubmitButton>
      </div>
    </form>
  );
}
