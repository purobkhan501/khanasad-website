"use server";

import { and, count, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { comments, contactMessages, subscribers, users } from "@/lib/db/schema";
import { destroyUserSessions, requireAdmin, requireUser } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import type { AdminFormState } from "@/lib/admin/types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MIN_PASSWORD_LENGTH = 10;
const MAX_PASSWORD_LENGTH = 128;

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

// Passwords are never trimmed: sign-in compares the exact characters typed.
function rawPassword(formData: FormData): string {
  return String(formData.get("password") ?? "");
}

function safeReturn(value: string, fallback: string): string {
  if (!value.startsWith("/admin/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}

export async function moderateComment(formData: FormData): Promise<void> {
  await requireUser();
  const id = text(formData, "id");
  const status = text(formData, "status");
  const returnTo = safeReturn(text(formData, "returnTo"), "/admin/comments");

  if (!UUID_PATTERN.test(id) || !["PENDING", "APPROVED", "SPAM"].includes(status)) {
    redirect("/admin/comments?error=invalid");
  }

  await db
    .update(comments)
    .set({ status: status as "PENDING" | "APPROVED" | "SPAM", moderatedAt: new Date() })
    .where(eq(comments.id, id));

  revalidatePath("/admin/comments");
  revalidatePath("/bn");
  revalidatePath("/en");
  redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}updated=1`);
}

export async function deleteComment(formData: FormData): Promise<void> {
  await requireUser();
  const id = text(formData, "id");
  const returnTo = safeReturn(text(formData, "returnTo"), "/admin/comments");
  if (!UUID_PATTERN.test(id)) redirect("/admin/comments?error=invalid");
  await db.delete(comments).where(eq(comments.id, id));
  revalidatePath("/admin/comments");
  redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}deleted=1`);
}

export async function setMessageStatus(formData: FormData): Promise<void> {
  await requireUser();
  const id = text(formData, "id");
  const status = text(formData, "status");
  const returnTo = safeReturn(text(formData, "returnTo"), "/admin/messages");
  if (!UUID_PATTERN.test(id) || !["NEW", "READ", "ARCHIVED"].includes(status)) {
    redirect("/admin/messages?error=invalid");
  }

  await db
    .update(contactMessages)
    .set({ status: status as "NEW" | "READ" | "ARCHIVED", readAt: status === "NEW" ? null : new Date() })
    .where(eq(contactMessages.id, id));

  revalidatePath("/admin/messages");
  redirect(`${returnTo}${returnTo.includes("?") ? "&" : "?"}updated=1`);
}

export async function deleteMessage(formData: FormData): Promise<void> {
  await requireUser();
  const id = text(formData, "id");
  const returnTo = safeReturn(text(formData, "returnTo"), "/admin/messages");
  if (!UUID_PATTERN.test(id)) redirect("/admin/messages?error=invalid");
  await db.delete(contactMessages).where(eq(contactMessages.id, id));
  revalidatePath("/admin/messages");
  redirect("/admin/messages?deleted=1");
}

export async function setSubscriberStatus(formData: FormData): Promise<void> {
  await requireUser();
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!UUID_PATTERN.test(id) || !["ACTIVE", "PENDING", "UNSUBSCRIBED"].includes(status)) {
    redirect("/admin/subscribers?error=invalid");
  }

  await db
    .update(subscribers)
    .set({
      status: status as "ACTIVE" | "PENDING" | "UNSUBSCRIBED",
      unsubscribedAt: status === "UNSUBSCRIBED" ? new Date() : null,
    })
    .where(eq(subscribers.id, id));

  revalidatePath("/admin/subscribers");
  redirect("/admin/subscribers?updated=1");
}

export async function deleteSubscriber(formData: FormData): Promise<void> {
  await requireUser();
  const id = text(formData, "id");
  if (!UUID_PATTERN.test(id)) redirect("/admin/subscribers?error=invalid");
  await db.delete(subscribers).where(eq(subscribers.id, id));
  revalidatePath("/admin/subscribers");
  redirect("/admin/subscribers?deleted=1");
}

export async function createUser(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};

  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const password = rawPassword(formData);
  const role = text(formData, "role") === "ADMIN" ? "ADMIN" : "EDITOR";

  if (!name) errors.name = "Enter the editor's name.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    errors.password = `Use at most ${MAX_PASSWORD_LENGTH} characters.`;
  }

  if (Object.keys(errors).length) {
    return { status: "error", message: "The account could not be created.", errors };
  }

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) {
    return {
      status: "error",
      message: "An account already uses that email address.",
      errors: { email: "Choose another email address." },
    };
  }

  try {
    await db.insert(users).values({
      name,
      email,
      passwordHash: await hashPassword(password),
      role,
    });
  } catch (error) {
    console.error("[admin] could not create user", error);
    return { status: "error", message: "The account could not be created. Please try again." };
  }

  revalidatePath("/admin/users");
  redirect("/admin/users?created=1");
}

export async function updateUserRole(formData: FormData): Promise<void> {
  const actor = await requireAdmin();
  const id = text(formData, "id");
  const role = text(formData, "role");
  if (!UUID_PATTERN.test(id) || !["ADMIN", "EDITOR"].includes(role)) {
    redirect("/admin/users?error=invalid");
  }

  const target = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!target[0]) redirect("/admin/users?error=missing");

  if (target[0].role === "ADMIN" && role === "EDITOR") {
    const adminRows = await db.select({ value: count(users.id) }).from(users).where(eq(users.role, "ADMIN"));
    if (Number(adminRows[0]?.value ?? 0) <= 1) {
      redirect("/admin/users?error=last-admin");
    }
  }

  await db.update(users).set({ role: role as "ADMIN" | "EDITOR", updatedAt: new Date() }).where(eq(users.id, id));
  console.info(`[admin] role updated for ${target[0].email} by ${actor.email}`);
  revalidatePath("/admin/users");
  redirect("/admin/users?updated=1");
}

export async function resetUserPassword(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const password = rawPassword(formData);

  if (!UUID_PATTERN.test(id)) {
    return { status: "error", message: "Invalid account reference." };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      status: "error",
      message: `Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`,
      errors: { password: "Too short." },
    };
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return {
      status: "error",
      message: `Use a password of at most ${MAX_PASSWORD_LENGTH} characters.`,
      errors: { password: "Too long." },
    };
  }

  const target = await db.select({ email: users.email }).from(users).where(eq(users.id, id)).limit(1);
  if (!target[0]) return { status: "error", message: "That account no longer exists." };

  try {
    await db
      .update(users)
      .set({ passwordHash: await hashPassword(password), updatedAt: new Date() })
      .where(eq(users.id, id));
    // A reset usually means the old password may be known to someone else, so every
    // existing session for the account must stop working.
    await destroyUserSessions(id);
  } catch (error) {
    console.error("[admin] could not reset password", error);
    return { status: "error", message: "The password could not be reset. Please try again." };
  }

  console.info(`[admin] password reset for ${target[0].email}`);
  revalidatePath("/admin/users");
  redirect("/admin/users?password=1");
}

export async function deleteUser(formData: FormData): Promise<void> {
  const actor = await requireAdmin();
  const id = text(formData, "id");
  if (!UUID_PATTERN.test(id)) redirect("/admin/users?error=invalid");
  if (id === actor.id) redirect("/admin/users?error=self");

  const target = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!target[0]) redirect("/admin/users?error=missing");

  if (target[0].role === "ADMIN") {
    const adminRows = await db
      .select({ value: count(users.id) })
      .from(users)
      .where(and(eq(users.role, "ADMIN"), ne(users.id, id)));
    if (Number(adminRows[0]?.value ?? 0) === 0) {
      redirect("/admin/users?error=last-admin");
    }
  }

  await db.delete(users).where(eq(users.id, id));
  console.info(`[admin] account removed for ${target[0].email} by ${actor.email}`);
  revalidatePath("/admin/users");
  redirect("/admin/users?deleted=1");
}
