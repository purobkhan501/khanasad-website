"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { galleryImages } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import type { GalleryCategory } from "@/lib/constants";
import type { AdminFormState } from "@/lib/admin/types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ASSET_PATTERN = /^\/(images|uploads)\/[A-Za-z0-9/_.-]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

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

function revalidateGallery() {
  for (const locale of ["bn", "en"] as const) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/gallery`);
  }
  revalidatePath("/admin/gallery");
}

export async function saveGalleryImage(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireUser();
  const errors: Record<string, string> = {};

  const rawId = text(formData, "id");
  const id = rawId && UUID_PATTERN.test(rawId) ? rawId : null;
  if (rawId && !id) return { status: "error", message: "Invalid image reference." };

  const src = text(formData, "src");
  if (!src) {
    errors.src = "Upload a photograph first.";
  } else if (!ASSET_PATTERN.test(src)) {
    errors.src = "Use an uploaded photograph or a path beginning with /images/ or /uploads/.";
  }

  const altBn = text(formData, "altBn");
  const altEn = text(formData, "altEn");
  if (!altBn) errors.altBn = "Describe the photograph in Bangla.";
  if (!altEn) errors.altEn = "Describe the photograph in English.";
  if (altBn.length > 240) errors.altBn = "Keep the Bangla description under 240 characters.";
  if (altEn.length > 240) errors.altEn = "Keep the English description under 240 characters.";

  const rawCategory = text(formData, "category");
  const category: GalleryCategory = GALLERY_CATEGORIES.includes(rawCategory as GalleryCategory)
    ? (rawCategory as GalleryCategory)
    : "PERSONAL";

  const takenAtRaw = text(formData, "takenAt");
  if (takenAtRaw && !DATE_PATTERN.test(takenAtRaw)) {
    errors.takenAt = "Use a valid calendar date.";
  }

  const widthRaw = text(formData, "width");
  const heightRaw = text(formData, "height");
  const width = widthRaw ? Number(widthRaw) : 1600;
  const height = heightRaw ? Number(heightRaw) : 1200;
  if (!Number.isInteger(width) || width < 100 || width > 12000) {
    errors.width = "Width must be a whole number between 100 and 12000.";
  }
  if (!Number.isInteger(height) || height < 100 || height > 12000) {
    errors.height = "Height must be a whole number between 100 and 12000.";
  }

  const sortRaw = text(formData, "sortOrder");
  const sortOrder = sortRaw ? Number(sortRaw) : 0;
  if (!Number.isInteger(sortOrder)) errors.sortOrder = "Sort order must be a whole number.";

  const creditUrl = httpUrl(text(formData, "creditUrl"), errors, "creditUrl");

  if (Object.keys(errors).length) {
    return { status: "error", message: "The photograph could not be saved. Please review the fields.", errors };
  }

  const values = {
    src,
    altBn,
    altEn,
    captionBn: nullable(text(formData, "captionBn")),
    captionEn: nullable(text(formData, "captionEn")),
    credit: nullable(text(formData, "credit")),
    creditUrl,
    category,
    takenAt: takenAtRaw || null,
    isPlaceholder: formData.get("isPlaceholder") === "on",
    sortOrder,
    width,
    height,
  };

  let imageId = id;
  try {
    if (imageId) {
      await db.update(galleryImages).set(values).where(eq(galleryImages.id, imageId));
    } else {
      const inserted = await db.insert(galleryImages).values(values).returning({ id: galleryImages.id });
      imageId = inserted[0].id;
    }
  } catch (error) {
    console.error("[admin] could not save gallery image", error);
    return { status: "error", message: "The photograph could not be saved. Please try again." };
  }

  revalidateGallery();
  redirect(`/admin/gallery/${imageId}?saved=1`);
}

export async function deleteGalleryImage(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!UUID_PATTERN.test(id)) redirect("/admin/gallery?error=invalid");
  await db.delete(galleryImages).where(eq(galleryImages.id, id));
  revalidateGallery();
  redirect("/admin/gallery?deleted=1");
}
