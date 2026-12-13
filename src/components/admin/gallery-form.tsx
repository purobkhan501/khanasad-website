"use client";

import { useActionState } from "react";
import { Camera, Save } from "lucide-react";
import { saveGalleryImage } from "@/actions/admin-gallery";
import { initialAdminFormState } from "@/lib/admin/types";
import { GALLERY_CATEGORIES, GALLERY_CATEGORY_LABELS } from "@/lib/constants";
import { AdminSubmitButton } from "@/components/admin/submit-button";
import { CheckboxField, Field } from "@/components/admin/field";
import { ImageField } from "@/components/admin/image-field";
import { AdminNotice } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export type GalleryFormInitial = {
  id: string | null;
  src: string;
  altBn: string;
  altEn: string;
  captionBn: string;
  captionEn: string;
  credit: string;
  creditUrl: string;
  category: (typeof GALLERY_CATEGORIES)[number];
  takenAt: string;
  isPlaceholder: boolean;
  sortOrder: string;
  width: string;
  height: string;
};

export function GalleryForm({ initial }: { initial: GalleryFormInitial }) {
  const [state, formAction] = useActionState(saveGalleryImage, initialAdminFormState);
  const error = (key: string) => state.errors?.[key];

  return (
    <form action={formAction} className="space-y-6">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      {state.status === "error" ? (
        <AdminNotice status="error">
          <p className="font-medium">{state.message ?? "The photograph could not be saved."}</p>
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
        <div className="space-y-6 xl:col-span-7">
          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Image record
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">The photograph</h2>
              </div>
              <Camera className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="space-y-5 p-4 sm:p-5">
              <ImageField
                name="src"
                label="Image"
                defaultValue={initial.src}
                error={error("src")}
                aspect="video"
                required
                hint="Upload a photograph only with the right to publish it. The file is converted to WebP and resized."
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Description — Bangla" htmlFor="altBn" error={error("altBn")}>
                  <input id="altBn" name="altBn" defaultValue={initial.altBn} className="admin-input admin-input-bn" />
                </Field>
                <Field label="Description — English" htmlFor="altEn" error={error("altEn")}>
                  <input id="altEn" name="altEn" defaultValue={initial.altEn} className="admin-input" />
                </Field>
              </div>
              <Field label="Caption — Bangla" htmlFor="captionBn">
                <textarea
                  id="captionBn"
                  name="captionBn"
                  defaultValue={initial.captionBn}
                  rows={2}
                  className="admin-textarea admin-textarea-bn"
                />
              </Field>
              <Field label="Caption — English" htmlFor="captionEn">
                <textarea
                  id="captionEn"
                  name="captionEn"
                  defaultValue={initial.captionEn}
                  rows={2}
                  className="admin-textarea"
                />
              </Field>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Credit & licence</h2>
            </div>
            <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
              <Field label="Credit" htmlFor="credit" hint="Photographer, collection or licence.">
                <input id="credit" name="credit" defaultValue={initial.credit} className="admin-input" />
              </Field>
              <Field label="Credit link" htmlFor="creditUrl" error={error("creditUrl")}>
                <input id="creditUrl" name="creditUrl" defaultValue={initial.creditUrl} placeholder="https://…" className="admin-input" />
              </Field>
            </div>
            <div className="border-t border-[#e3d9c8] p-4 sm:p-5">
              <CheckboxField
                name="isPlaceholder"
                label="This is a placeholder photograph, not an authentic image of the author"
                hint="The public gallery displays a clear label and never presents a stock or generated image as the author."
                defaultChecked={initial.isPlaceholder}
              />
            </div>
          </section>
        </div>

        <div className="space-y-6 xl:col-span-5">
          <section className="admin-card">
            <div className="admin-card-header">
              <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Gallery details</h2>
            </div>
            <div className="space-y-4 p-4 sm:p-5">
              <Field label="Category" htmlFor="category">
                <select id="category" name="category" defaultValue={initial.category} className="admin-select">
                  {GALLERY_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {GALLERY_CATEGORY_LABELS[category].bn} · {GALLERY_CATEGORY_LABELS[category].en}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Date taken" htmlFor="takenAt" error={error("takenAt")}>
                <input id="takenAt" name="takenAt" type="date" defaultValue={initial.takenAt} className="admin-input" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Width (px)" htmlFor="width" error={error("width")}>
                  <input id="width" name="width" type="number" defaultValue={initial.width} className="admin-input" />
                </Field>
                <Field label="Height (px)" htmlFor="height" error={error("height")}>
                  <input id="height" name="height" type="number" defaultValue={initial.height} className="admin-input" />
                </Field>
              </div>
              <Field label="Sort order" htmlFor="sortOrder" error={error("sortOrder")}>
                <input id="sortOrder" name="sortOrder" type="number" defaultValue={initial.sortOrder} className="admin-input" />
              </Field>
              <AdminSubmitButton className="w-full" pendingLabel="Saving photograph…">
                <Save className="h-4 w-4" /> Save photograph
              </AdminSubmitButton>
            </div>
          </section>

          <div className={cn("border p-4", "border-[#d8ccb9] bg-[#f7f2e7]")}>
            <p className="font-ui text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-[#6d6658]">
              Dignity over decoration
            </p>
            <p className="mt-2 font-ui text-[0.68rem] leading-relaxed text-[#6d6658]">
              Never upload an AI-generated or unrelated portrait and label it as the author. If no authentic photograph
              is available, leave the gallery record marked as a placeholder or wait for the family to supply one.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end border-t border-[#d8ccb9] pt-5">
        <AdminSubmitButton pendingLabel="Saving photograph…">
          <Save className="h-4 w-4" /> Save photograph
        </AdminSubmitButton>
      </div>
    </form>
  );
}
