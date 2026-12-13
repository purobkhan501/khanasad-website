"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, getRequestContext, hashIp } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import type { AdminFormState } from "@/lib/admin/types";

function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  if (!next.startsWith("/admin") || next.startsWith("//") || next.startsWith("/admin/login")) return "/admin";
  return next;
}

export async function signIn(prevState: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!email || !password) {
    return { status: "error", message: "Enter your email address and password." };
  }

  const { ip, userAgent } = await getRequestContext();
  const limiter = rateLimit(`admin-login:${hashIp(ip)}`, 8, 15 * 60 * 1000);
  if (!limiter.ok) {
    return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
  }

  try {
    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return { status: "error", message: "The email address or password is incorrect." };
    }

    await createSession(user.id, userAgent);
    console.info(`[auth] sign-in ${user.email}`);
  } catch (error) {
    console.error("[auth] sign-in failed", error);
    return { status: "error", message: "Sign-in is temporarily unavailable. Please try again." };
  }

  redirect(next);
}

export async function signOut(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}
