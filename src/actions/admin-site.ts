"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { authorProfile, siteSettings, socialLinks } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import type { AdminFormState } from "@/lib/admin/types";

const ASSET_PATTERN = /^\/(images|uploads)\/[A-Za-z0-9/_.-]+$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function nullable(value: string): string | null {
  return value.length ? value : null;
}

function httpUrl(value: string, errors: Record<string, string>, key: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("protocol");
    return url.toString();
  } catch {
    errors[key] = "Enter a complete http:// or https:// address.";
    return null;
  }
}

function revalidateSite() {
  for (const locale of ["bn", "en"] as const) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/about`);
    revalidatePath(`/${locale}/contact`);
    revalidatePath(`/${locale}/books`);
    revalidatePath(`/${locale}/writings`);
  }
  revalidatePath("/admin/profile");
  revalidatePath("/admin/settings");
  revalidatePath("/sitemap.xml");
}

export async function saveProfile(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireUser();
  const errors: Record<string, string> = {};

  const nameBn = text(formData, "nameBn");
  const nameEn = text(formData, "nameEn");
  if (!nameBn) errors.nameBn = "The Bangla name is required.";
  if (!nameEn) errors.nameEn = "The English name is required.";

  const email = text(formData, "email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address, or leave the field empty.";
  }

  const portraitRaw = text(formData, "portraitImage");
  let portraitImage: string | null = null;
  if (portraitRaw) {
    if (!ASSET_PATTERN.test(portraitRaw)) {
      errors.portraitImage = "Use an uploaded image or a path beginning with /images/ or /uploads/.";
    } else {
      portraitImage = portraitRaw;
    }
  }

  if (Object.keys(errors).length) {
    return { status: "error", message: "The profile could not be saved. Please review the fields.", errors };
  }

  const values = {
    nameBn,
    nameEn,
    identityBn: nullable(text(formData, "identityBn")),
    identityEn: nullable(text(formData, "identityEn")),
    introBn: nullable(text(formData, "introBn")),
    introEn: nullable(text(formData, "introEn")),
    bioBn: nullable(text(formData, "bioBn")),
    bioEn: nullable(text(formData, "bioEn")),
    journeyBn: nullable(text(formData, "journeyBn")),
    journeyEn: nullable(text(formData, "journeyEn")),
    philosophyBn: nullable(text(formData, "philosophyBn")),
    philosophyEn: nullable(text(formData, "philosophyEn")),
    backgroundBn: nullable(text(formData, "backgroundBn")),
    backgroundEn: nullable(text(formData, "backgroundEn")),
    publicationsBn: nullable(text(formData, "publicationsBn")),
    publicationsEn: nullable(text(formData, "publicationsEn")),
    portraitImage,
    portraitCaptionBn: nullable(text(formData, "portraitCaptionBn")),
    portraitCaptionEn: nullable(text(formData, "portraitCaptionEn")),
    email: email || null,
    locationBn: nullable(text(formData, "locationBn")),
    locationEn: nullable(text(formData, "locationEn")),
    updatedAt: new Date(),
  };

  try {
    await db
      .insert(authorProfile)
      .values({ id: "main", ...values })
      .onConflictDoUpdate({ target: authorProfile.id, set: values });
  } catch (error) {
    console.error("[admin] could not save profile", error);
    return { status: "error", message: "The profile could not be saved. Please try again." };
  }

  revalidateSite();
  revalidatePath("/admin/profile");
  redirect("/admin/profile?saved=1");
}

export async function saveSettings(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireUser();
  const errors: Record<string, string> = {};

  const siteNameBn = text(formData, "siteNameBn");
  const siteNameEn = text(formData, "siteNameEn");
  if (!siteNameBn) errors.siteNameBn = "The Bangla site name is required.";
  if (!siteNameEn) errors.siteNameEn = "The English site name is required.";

  const contactEmail = text(formData, "contactEmail");
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    errors.contactEmail = "Enter a valid email address, or leave the field empty.";
  }

  const ogRaw = text(formData, "ogImage");
  let ogImage: string | null = null;
  if (ogRaw) {
    if (!ASSET_PATTERN.test(ogRaw)) {
      errors.ogImage = "Use an uploaded image or a path beginning with /images/ or /uploads/.";
    } else {
      ogImage = ogRaw;
    }
  }

  const seoTitleBn = text(formData, "seoTitleBn");
  const seoTitleEn = text(formData, "seoTitleEn");
  const seoDescriptionBn = text(formData, "seoDescriptionBn");
  const seoDescriptionEn = text(formData, "seoDescriptionEn");
  if (seoTitleBn.length > 70) errors.seoTitleBn = "Keep the Bangla SEO title under 70 characters.";
  if (seoTitleEn.length > 70) errors.seoTitleEn = "Keep the English SEO title under 70 characters.";
  if (seoDescriptionBn.length > 180) {
    errors.seoDescriptionBn = "Keep the Bangla SEO description under 180 characters.";
  }
  if (seoDescriptionEn.length > 180) {
    errors.seoDescriptionEn = "Keep the English SEO description under 180 characters.";
  }

  if (Object.keys(errors).length) {
    return { status: "error", message: "The settings could not be saved. Please review the fields.", errors };
  }

  const values = {
    siteNameBn,
    siteNameEn,
    taglineBn: nullable(text(formData, "taglineBn")),
    taglineEn: nullable(text(formData, "taglineEn")),
    heroIntroBn: nullable(text(formData, "heroIntroBn")),
    heroIntroEn: nullable(text(formData, "heroIntroEn")),
    statementBn: nullable(text(formData, "statementBn")),
    statementEn: nullable(text(formData, "statementEn")),
    statementAttributionBn: nullable(text(formData, "statementAttributionBn")),
    statementAttributionEn: nullable(text(formData, "statementAttributionEn")),
    archiveNoticeBn: nullable(text(formData, "archiveNoticeBn")),
    archiveNoticeEn: nullable(text(formData, "archiveNoticeEn")),
    showArchiveNotice: formData.get("showArchiveNotice") === "on",
    newsletterTitleBn: nullable(text(formData, "newsletterTitleBn")),
    newsletterTitleEn: nullable(text(formData, "newsletterTitleEn")),
    newsletterTextBn: nullable(text(formData, "newsletterTextBn")),
    newsletterTextEn: nullable(text(formData, "newsletterTextEn")),
    footerNoteBn: nullable(text(formData, "footerNoteBn")),
    footerNoteEn: nullable(text(formData, "footerNoteEn")),
    contactEmail: contactEmail || null,
    seoTitleBn: nullable(seoTitleBn),
    seoTitleEn: nullable(seoTitleEn),
    seoDescriptionBn: nullable(seoDescriptionBn),
    seoDescriptionEn: nullable(seoDescriptionEn),
    ogImage,
    showNewsletter: formData.get("showNewsletter") === "on",
    updatedAt: new Date(),
  };

  try {
    await db
      .insert(siteSettings)
      .values({ id: "main", ...values })
      .onConflictDoUpdate({ target: siteSettings.id, set: values });
  } catch (error) {
    console.error("[admin] could not save settings", error);
    return { status: "error", message: "The settings could not be saved. Please try again." };
  }

  revalidateSite();
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function saveSocialLink(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireUser();
  const errors: Record<string, string> = {};

  const rawId = text(formData, "id");
  const id = rawId && UUID_PATTERN.test(rawId) ? rawId : null;
  if (rawId && !id) return { status: "error", message: "Invalid social link reference." };

  const platform = text(formData, "platform").toLowerCase();
  const label = text(formData, "label");
  const url = httpUrl(text(formData, "url"), errors, "url");

  if (!platform) errors.platform = "Choose a platform.";
  if (!label) errors.label = "Add a visible label.";
  if (!url && !errors.url) errors.url = "Add the profile address.";

  const sortRaw = text(formData, "sortOrder");
  const sortOrder = sortRaw ? Number(sortRaw) : 0;
  if (!Number.isInteger(sortOrder)) errors.sortOrder = "Sort order must be a whole number.";

  if (Object.keys(errors).length) {
    return { status: "error", message: "The social link could not be saved.", errors };
  }

  const values = {
    platform,
    label,
    url: url as string,
    visible: formData.get("visible") === "on",
    sortOrder,
  };

  try {
    if (id) {
      await db.update(socialLinks).set(values).where(eq(socialLinks.id, id));
    } else {
      await db.insert(socialLinks).values(values);
    }
  } catch (error) {
    console.error("[admin] could not save social link", error);
    return { status: "error", message: "The social link could not be saved. Please try again." };
  }

  revalidateSite();
  revalidatePath("/admin/social-links");
  redirect("/admin/social-links?saved=1");
}

export async function deleteSocialLink(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!UUID_PATTERN.test(id)) redirect("/admin/social-links?error=invalid");
  await db.delete(socialLinks).where(eq(socialLinks.id, id));
  revalidateSite();
  redirect("/admin/social-links?deleted=1");
}
