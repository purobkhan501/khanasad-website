"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, BookOpen, ImageIcon, Info, Save, Tag } from "lucide-react";
import { saveArticle } from "@/actions/admin-articles";
import { initialAdminFormState } from "@/lib/admin/types";
import { AdminSubmitButton } from "@/components/admin/submit-button";
import { CheckboxField, Field } from "@/components/admin/field";
import { ImageField } from "@/components/admin/image-field";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { AdminNotice } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export type ArticleTranslationInput = {
  title: string;
  subtitle: string;
  excerpt: string;
  content: string;
  byline: string;
  seoTitle: string;
  seoDescription: string;
  published: boolean;
};

export type ArticleFormInitial = {
  id: string | null;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED";
  publishedAt: string;
  categoryId: string;
  featured: boolean;
  allowComments: boolean;
  isPlaceholder: boolean;
  coverImage: string;
  coverAltBn: string;
  coverAltEn: string;
  coverCredit: string;
  coverCreditUrl: string;
  sourceUrl: string;
  sourceLabel: string;
  tagIds: string[];
  bn: ArticleTranslationInput;
  en: ArticleTranslationInput;
};

type Option = { id: string; nameBn: string; nameEn: string };

export function ArticleForm({
  initial,
  categories,
  tags,
  publicSlug,
}: {
  initial: ArticleFormInitial;
  categories: Option[];
  tags: Option[];
  publicSlug?: string | null;
}) {
  const [state, formAction] = useActionState(saveArticle, initialAdminFormState);
  const [tab, setTab] = useState<"bn" | "en">("bn");

  const error = (key: string) => state.errors?.[key];

  return (
    <form action={formAction} className="space-y-6">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      {state.status === "error" ? (
        <AdminNotice status="error">
          <p className="font-medium">{state.message ?? "The article could not be saved."}</p>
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
                  Language versions
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">The text</h2>
              </div>
              <p className="font-ui text-[0.62rem] text-[#8a8170]">
                {tab === "bn" ? "বাংলা সংস্করণ" : "English version"}
              </p>
            </div>

            <div className="border-b border-[#e3d9c8] px-4 pt-3">
              <div className="flex gap-1" role="tablist" aria-label="Language versions">
                {(
                  [
                    { key: "bn", label: "বাংলা", en: "Bangla" },
                    { key: "en", label: "English", en: "English" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={tab === item.key}
                    onClick={() => setTab(item.key)}
                    className={cn(
                      "border-b-2 px-4 py-2.5 font-ui text-[0.78rem] transition-colors",
                      tab === item.key
                        ? "border-[#6e2b2f] font-medium text-[#1b1a16]"
                        : "border-transparent text-[#8a8170] hover:text-[#1b1a16]",
                    )}
                  >
                    {item.label}
                    <span className="ml-1.5 text-[0.58rem] uppercase tracking-[0.1em] text-[#a39a89]">
                      {item.key}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {(
              [
                { key: "bn", data: initial.bn, suffix: "Bn", panel: tab === "bn" },
                { key: "en", data: initial.en, suffix: "En", panel: tab === "en" },
              ] as const
            ).map((version) => (
              <div
                key={version.key}
                role="tabpanel"
                className={cn("space-y-5 p-4 sm:p-5", !version.panel && "hidden")}
              >
                {version.key === "en" && !version.data.title && !version.data.content ? (
                  <p className="border-l-2 border-[#b9c3cd] bg-[#eaf0f3] px-3 py-2.5 font-ui text-[0.72rem] leading-relaxed text-[#435762]">
                    The English version is optional. If it is left empty, the language switcher and hreflang tags
                    will mark the translation as unavailable. Nothing is machine-translated automatically.
                  </p>
                ) : null}

                <Field
                  label={version.key === "bn" ? "শিরোনাম (required)" : "Title"}
                  htmlFor={`title${version.suffix}`}
                  error={error(`title${version.suffix}`)}
                >
                  <input
                    id={`title${version.suffix}`}
                    name={`title${version.suffix}`}
                    defaultValue={version.data.title}
                    className={cn("admin-input", version.key === "bn" && "admin-input-bn")}
                    placeholder={version.key === "bn" ? "লেখার শিরোনাম" : "Article title"}
                  />
                </Field>

                <Field
                  label={version.key === "bn" ? "উপশিরোনাম" : "Subtitle"}
                  htmlFor={`subtitle${version.suffix}`}
                >
                  <input
                    id={`subtitle${version.suffix}`}
                    name={`subtitle${version.suffix}`}
                    defaultValue={version.data.subtitle}
                    className={cn("admin-input", version.key === "bn" && "admin-input-bn")}
                    placeholder={version.key === "bn" ? "ঐচ্ছিক উপশিরোনাম" : "Optional subtitle"}
                  />
                </Field>

                <Field
                  label={version.key === "bn" ? "সারসংক্ষেপ" : "Excerpt"}
                  htmlFor={`excerpt${version.suffix}`}
                  hint="Used on cards, in search results and social previews. Leave empty to generate it from the opening text."
                >
                  <textarea
                    id={`excerpt${version.suffix}`}
                    name={`excerpt${version.suffix}`}
                    defaultValue={version.data.excerpt}
                    rows={3}
                    className={cn("admin-textarea", version.key === "bn" && "admin-textarea-bn")}
                  />
                </Field>

                <Field
                  label={version.key === "bn" ? "লেখকের নাম" : "Byline"}
                  htmlFor={`byline${version.suffix}`}
                  hint="Leave empty to use the author profile name."
                >
                  <input
                    id={`byline${version.suffix}`}
                    name={`byline${version.suffix}`}
                    defaultValue={version.data.byline}
                    className={cn("admin-input", version.key === "bn" && "admin-input-bn")}
                  />
                </Field>

                <div>
                  <span className="admin-label">{version.key === "bn" ? "মূল লেখা" : "Body"}</span>
                  <TiptapEditor
                    name={`content${version.suffix}`}
                    initialContent={version.data.content}
                    placeholder={
                      version.key === "bn"
                        ? "এখানে লেখাটি লিখুন… অনুচ্ছেদ, উপশিরোনাম ও উদ্ধৃতি ব্যবহার করা যাবে।"
                        : "Write the article here… Paragraphs, subheadings and quotations are supported."
                    }
                    locale={version.key}
                    error={error(`content${version.suffix}`)}
                  />
                </div>

                <details className="border border-[#e3d9c8] bg-[#fbf8f1] open:bg-[#fffdf8]">
                  <summary className="cursor-pointer px-4 py-3 font-ui text-[0.72rem] font-medium text-[#5c5548]">
                    Search engine listing (optional)
                  </summary>
                  <div className="space-y-4 border-t border-[#e3d9c8] p-4">
                    <Field
                      label="SEO title"
                      htmlFor={`seoTitle${version.suffix}`}
                      hint="Up to 70 characters. Falls back to the article title."
                      error={error(`seoTitle${version.suffix}`)}
                    >
                      <input
                        id={`seoTitle${version.suffix}`}
                        name={`seoTitle${version.suffix}`}
                        defaultValue={version.data.seoTitle}
                        maxLength={70}
                        className={cn("admin-input", version.key === "bn" && "admin-input-bn")}
                      />
                    </Field>
                    <Field
                      label="SEO description"
                      htmlFor={`seoDescription${version.suffix}`}
                      hint="Up to 180 characters. Falls back to the excerpt."
                      error={error(`seoDescription${version.suffix}`)}
                    >
                      <textarea
                        id={`seoDescription${version.suffix}`}
                        name={`seoDescription${version.suffix}`}
                        defaultValue={version.data.seoDescription}
                        maxLength={180}
                        rows={2}
                        className={cn("admin-textarea", version.key === "bn" && "admin-textarea-bn")}
                      />
                    </Field>
                  </div>
                </details>

                <label className="flex cursor-pointer items-start gap-3 border border-[#e3d9c8] bg-[#fffdf8] px-3.5 py-3">
                  <input
                    type="checkbox"
                    name={`published${version.suffix}`}
                    defaultChecked={version.data.published}
                    className="mt-0.5 h-4 w-4 accent-[#55604a]"
                  />
                  <span>
                    <span className="block font-ui text-[0.78rem] font-medium text-[#1b1a16]">
                      Show this language version on the public site
                    </span>
                    <span className="mt-0.5 block font-ui text-[0.64rem] leading-relaxed text-[#8a8170]">
                      The article itself must also be published; this only controls whether this translation is listed.
                    </span>
                  </span>
                </label>
              </div>
            ))}
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Source & verification
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Provenance</h2>
              </div>
              <BookOpen className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
              <Field
                label="Source address"
                htmlFor="sourceUrl"
                hint="Where the text or record was verified."
                error={error("sourceUrl")}
              >
                <input
                  id="sourceUrl"
                  name="sourceUrl"
                  defaultValue={initial.sourceUrl}
                  placeholder="https://…"
                  className="admin-input"
                />
              </Field>
              <Field label="Source label" htmlFor="sourceLabel">
                <input
                  id="sourceLabel"
                  name="sourceLabel"
                  defaultValue={initial.sourceLabel}
                  placeholder="Publication, archive or collection"
                  className="admin-input"
                />
              </Field>
            </div>
            <div className="border-t border-[#e3d9c8] p-4 sm:p-5">
              <CheckboxField
                name="isPlaceholder"
                label="Mark as an editorial note, not the author's original writing"
                hint="The public article shows a clear disclosure and is excluded from claims of authorship. Use this for archive notes written by the editorial desk."
                defaultChecked={initial.isPlaceholder}
              />
            </div>
          </section>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <section className="admin-card">
            <div className="admin-card-header">
              <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Publication</h2>
              <Save className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="space-y-4 p-4 sm:p-5">
              <Field label="Status" htmlFor="status">
                <select id="status" name="status" defaultValue={initial.status} className="admin-select">
                  <option value="DRAFT">Draft — not visible</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="SCHEDULED">Scheduled — appears at the chosen time</option>
                </select>
              </Field>

              <Field
                label="Publication date"
                htmlFor="publishedAt"
                hint="Required for scheduled articles. Leave empty when publishing now."
                error={error("publishedAt")}
              >
                <input
                  id="publishedAt"
                  name="publishedAt"
                  type="datetime-local"
                  defaultValue={initial.publishedAt}
                  className="admin-input"
                />
              </Field>

              <Field label="URL slug" htmlFor="slug" hint="Lowercase letters, numbers and hyphens." error={error("slug")}>
                <input
                  id="slug"
                  name="slug"
                  defaultValue={initial.slug}
                  placeholder="ekti-pathokkhor-suchona"
                  className="admin-input font-mono text-[0.78rem]"
                />
              </Field>

              {publicSlug ? (
                <Link
                  href={`/bn/writings/${publicSlug}`}
                  target="_blank"
                  className="admin-link inline-block font-ui text-[0.68rem]"
                >
                  Open the public page ↗
                </Link>
              ) : null}

              <Field label="Category" htmlFor="categoryId" error={error("categoryId")}>
                <select id="categoryId" name="categoryId" defaultValue={initial.categoryId} className="admin-select">
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.nameBn} · {category.nameEn}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="space-y-2">
                <CheckboxField
                  name="featured"
                  label="Feature on the homepage"
                  hint="The most recent featured article becomes the lead story."
                  defaultChecked={initial.featured}
                />
                <CheckboxField
                  name="allowComments"
                  label="Allow reader comments"
                  hint="Comments are held for moderation before appearing."
                  defaultChecked={initial.allowComments}
                />
              </div>

              <AdminSubmitButton className="w-full" pendingLabel="Saving article…">
                <Save className="h-4 w-4" /> Save article
              </AdminSubmitButton>
              <p className="font-ui text-[0.6rem] leading-relaxed text-[#8a8170]">
                Scheduled records become publicly visible at the chosen time without any further action.
              </p>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Cover image</h2>
              <ImageIcon className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="space-y-4 p-4 sm:p-5">
              <ImageField
                name="coverImage"
                label="Image"
                defaultValue={initial.coverImage}
                error={error("coverImage")}
                hint="Use a licensed photograph or a generated paper texture. Never present an unrelated portrait as the author."
              />
              <Field label="Alt text — Bangla" htmlFor="coverAltBn">
                <input
                  id="coverAltBn"
                  name="coverAltBn"
                  defaultValue={initial.coverAltBn}
                  className="admin-input admin-input-bn"
                />
              </Field>
              <Field label="Alt text — English" htmlFor="coverAltEn">
                <input
                  id="coverAltEn"
                  name="coverAltEn"
                  defaultValue={initial.coverAltEn}
                  className="admin-input"
                />
              </Field>
              <Field label="Credit" htmlFor="coverCredit" hint="Photographer, collection or licence.">
                <input
                  id="coverCredit"
                  name="coverCredit"
                  defaultValue={initial.coverCredit}
                  className="admin-input"
                />
              </Field>
              <Field label="Credit link" htmlFor="coverCreditUrl" error={error("coverCreditUrl")}>
                <input
                  id="coverCreditUrl"
                  name="coverCreditUrl"
                  defaultValue={initial.coverCreditUrl}
                  placeholder="https://…"
                  className="admin-input"
                />
              </Field>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <h2 className="font-heading text-[1.25rem] text-[#1b1a16]">Tags</h2>
              <Tag className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="p-4 sm:p-5">
              {tags.length ? (
                <div className="grid max-h-64 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-1">
                  {tags.map((tag) => (
                    <label
                      key={tag.id}
                      className="flex cursor-pointer items-center gap-2.5 border border-[#e3d9c8] bg-[#fffdf8] px-2.5 py-2 font-ui text-[0.72rem] text-[#4a463c]"
                    >
                      <input
                        type="checkbox"
                        name="tagIds"
                        value={tag.id}
                        defaultChecked={initial.tagIds.includes(tag.id)}
                        className="h-3.5 w-3.5 accent-[#55604a]"
                      />
                      {tag.nameBn} <span className="text-[#a39a89]">· {tag.nameEn}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="font-ui text-[0.72rem] leading-relaxed text-[#8a8170]">
                  No tags exist yet.{" "}
                  <Link href="/admin/tags" className="admin-link">
                    Create tags
                  </Link>{" "}
                  to group related writing.
                </p>
              )}
            </div>
          </section>

          <section className="border border-[#d8ccb9] bg-[#f7f2e7] p-4">
            <p className="flex items-center gap-2 font-ui text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-[#6d6658]">
              <Info className="h-3.5 w-3.5" /> Editorial reminder
            </p>
            <p className="mt-2 font-ui text-[0.68rem] leading-relaxed text-[#6d6658]">
              Do not invent biography, publication details or quotations. Keep dates as they appear in the source,
              and mark every unverified record clearly.
            </p>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d8ccb9] pt-5">
        <p className="flex items-center gap-2 font-ui text-[0.66rem] text-[#8a8170]">
          <AlertCircle className="h-3.5 w-3.5" /> The public site updates as soon as the record is saved.
        </p>
        <AdminSubmitButton pendingLabel="Saving article…">
          <Save className="h-4 w-4" /> Save article
        </AdminSubmitButton>
      </div>
    </form>
  );
}
