"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { books } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import type { AdminFormState } from "@/lib/admin/types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ASSET_PATTERN = /^\/(images|uploads)\/[A-Za-z0-9/_.-]+$/;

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

function revalidateBooks() {
  for (const locale of ["bn", "en"] as const) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/books`);
  }
  revalidatePath("/admin/books");
  revalidatePath("/sitemap.xml");
}

export async function saveBook(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireUser();
  const errors: Record<string, string> = {};

  const rawId = text(formData, "id");
  const id = rawId && UUID_PATTERN.test(rawId) ? rawId : null;
  if (rawId && !id) return { status: "error", message: "Invalid book reference." };

  const titleBn = text(formData, "titleBn");
  const titleEn = text(formData, "titleEn");
  if (!titleBn) errors.titleBn = "The Bangla title is required.";
  if (!titleEn) errors.titleEn = "The English title is required.";

  const yearRaw = text(formData, "year");
  const year = yearRaw ? Number(yearRaw) : null;
  if (yearRaw && (!Number.isInteger(year) || Number(year) < 1800 || Number(year) > 2100)) {
    errors.year = "Enter a publication year between 1800 and 2100.";
  }

  const sortRaw = text(formData, "sortOrder");
  const sortOrder = sortRaw ? Number(sortRaw) : 0;
  if (!Number.isFinite(sortOrder) || !Number.isInteger(sortOrder)) {
    errors.sortOrder = "Sort order must be a whole number.";
  }

  const coverRaw = text(formData, "coverImage");
  let coverImage: string | null = null;
  if (coverRaw) {
    if (!ASSET_PATTERN.test(coverRaw)) {
      errors.coverImage = "Use an uploaded image or a path beginning with /images/ or /uploads/.";
    } else {
      coverImage = coverRaw;
    }
  }

  const purchaseUrl = httpUrl(text(formData, "purchaseUrl"), errors, "purchaseUrl");

  if (Object.keys(errors).length) {
    return { status: "error", message: "The book could not be saved. Please review the fields.", errors };
  }

  if (coverImage) {
    const duplicate = await db
      .select({ id: books.id })
      .from(books)
      .where(eq(books.coverImage, coverImage))
      .limit(1);
    if (duplicate.length && duplicate[0].id !== id) {
      return {
        status: "error",
        message: "Another book already uses this cover image.",
        errors: { coverImage: "Upload a different cover." },
      };
    }
  }

  const values = {
    titleBn,
    titleEn,
    subtitleBn: nullable(text(formData, "subtitleBn")),
    subtitleEn: nullable(text(formData, "subtitleEn")),
    descriptionBn: nullable(text(formData, "descriptionBn")),
    descriptionEn: nullable(text(formData, "descriptionEn")),
    coverImage,
    publisherBn: nullable(text(formData, "publisherBn")),
    publisherEn: nullable(text(formData, "publisherEn")),
    year: year ? Number(year) : null,
    purchaseUrl,
    featured: formData.get("featured") === "on",
    sortOrder,
    updatedAt: new Date(),
  };

  let bookId = id;
  try {
    if (bookId) {
      await db.update(books).set(values).where(eq(books.id, bookId));
    } else {
      const inserted = await db.insert(books).values(values).returning({ id: books.id });
      bookId = inserted[0].id;
    }
  } catch (error) {
    console.error("[admin] could not save book", error);
    return { status: "error", message: "The book could not be saved. Please try again." };
  }

  revalidateBooks();
  redirect(`/admin/books/${bookId}?saved=1`);
}

export async function deleteBook(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!UUID_PATTERN.test(id)) redirect("/admin/books?error=invalid");
  await db.delete(books).where(eq(books.id, id));
  revalidateBooks();
  redirect("/admin/books?deleted=1");
}
