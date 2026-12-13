"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { categories, tags } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { validSlug } from "@/lib/utils";
import type { AdminFormState } from "@/lib/admin/types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function nullable(value: string): string | null {
  return value.length ? value : null;
}

function revalidateTaxonomy() {
  for (const locale of ["bn", "en"] as const) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/writings`);
  }
  revalidatePath("/admin/categories");
  revalidatePath("/admin/tags");
}

export async function saveCategory(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireUser();
  const errors: Record<string, string> = {};

  const rawId = text(formData, "id");
  const id = rawId && UUID_PATTERN.test(rawId) ? rawId : null;
  if (rawId && !id) return { status: "error", message: "Invalid category reference." };

  const slug = text(formData, "slug").toLowerCase();
  const nameBn = text(formData, "nameBn");
  const nameEn = text(formData, "nameEn");

  if (!slug || !validSlug(slug)) {
    errors.slug = "Use lowercase letters, numbers and single hyphens.";
  }
  if (!nameBn) errors.nameBn = "The Bangla name is required.";
  if (!nameEn) errors.nameEn = "The English name is required.";

  const sortRaw = text(formData, "sortOrder");
  const sortOrder = sortRaw ? Number(sortRaw) : 0;
  if (!Number.isFinite(sortOrder) || !Number.isInteger(sortOrder)) {
    errors.sortOrder = "Sort order must be a whole number.";
  }

  if (Object.keys(errors).length) {
    return { status: "error", message: "Please correct the category fields.", errors };
  }

  const duplicate = await db
    .select({ id: categories.id })
    .from(categories)
    .where(id ? and(eq(categories.slug, slug), ne(categories.id, id)) : eq(categories.slug, slug))
    .limit(1);
  if (duplicate.length) {
    return { status: "error", message: "That slug is already in use.", errors: { slug: "Choose another slug." } };
  }

  const values = {
    slug,
    nameBn,
    nameEn,
    descriptionBn: nullable(text(formData, "descriptionBn")),
    descriptionEn: nullable(text(formData, "descriptionEn")),
    sortOrder,
  };

  try {
    if (id) {
      await db.update(categories).set(values).where(eq(categories.id, id));
    } else {
      await db.insert(categories).values(values);
    }
  } catch (error) {
    console.error("[admin] could not save category", error);
    return { status: "error", message: "The category could not be saved. Please try again." };
  }

  revalidateTaxonomy();
  redirect("/admin/categories?saved=1");
}

export async function deleteCategory(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!UUID_PATTERN.test(id)) redirect("/admin/categories?error=invalid");
  await db.delete(categories).where(eq(categories.id, id));
  revalidateTaxonomy();
  redirect("/admin/categories?deleted=1");
}

export async function saveTag(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireUser();
  const errors: Record<string, string> = {};

  const rawId = text(formData, "id");
  const id = rawId && UUID_PATTERN.test(rawId) ? rawId : null;
  if (rawId && !id) return { status: "error", message: "Invalid tag reference." };

  const slug = text(formData, "slug").toLowerCase();
  const nameBn = text(formData, "nameBn");
  const nameEn = text(formData, "nameEn");

  if (!slug || !validSlug(slug)) {
    errors.slug = "Use lowercase letters, numbers and single hyphens.";
  }
  if (!nameBn) errors.nameBn = "The Bangla name is required.";
  if (!nameEn) errors.nameEn = "The English name is required.";

  if (Object.keys(errors).length) {
    return { status: "error", message: "Please correct the tag fields.", errors };
  }

  const duplicate = await db
    .select({ id: tags.id })
    .from(tags)
    .where(id ? and(eq(tags.slug, slug), ne(tags.id, id)) : eq(tags.slug, slug))
    .limit(1);
  if (duplicate.length) {
    return { status: "error", message: "That slug is already in use.", errors: { slug: "Choose another slug." } };
  }

  try {
    if (id) {
      await db.update(tags).set({ slug, nameBn, nameEn }).where(eq(tags.id, id));
    } else {
      await db.insert(tags).values({ slug, nameBn, nameEn });
    }
  } catch (error) {
    console.error("[admin] could not save tag", error);
    return { status: "error", message: "The tag could not be saved. Please try again." };
  }

  revalidateTaxonomy();
  redirect("/admin/tags?saved=1");
}

export async function deleteTag(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!UUID_PATTERN.test(id)) redirect("/admin/tags?error=invalid");
  await db.delete(tags).where(eq(tags.id, id));
  revalidateTaxonomy();
  redirect("/admin/tags?deleted=1");
}
