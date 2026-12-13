"use server";

import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, getRequestContext, hashIp } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import type { AdminFormState } from "@/lib/admin/types";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 256;
const INVALID_CREDENTIALS = "The email address or password is incorrect.";

// A real scrypt hash of a random secret. Verifying against it when the account does
// not exist makes unknown and known emails take about the same time to reject.
let dummyHashPromise: Promise<string> | null = null;
function getDummyHash(): Promise<string> {
  if (!dummyHashPromise) dummyHashPromise = hashPassword(randomBytes(24).toString("base64url"));
  return dummyHashPromise;
}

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

  if (email.length > MAX_EMAIL_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    return { status: "error", message: INVALID_CREDENTIALS };
  }

  const { ip, userAgent } = await getRequestContext();
  // Two buckets: one per client so a single browser cannot hammer the form, one per
  // account so guessing a password is slow even when the attacker rotates clients.
  const byClient = rateLimit(`admin-login:client:${hashIp(ip)}`, 20, LOGIN_WINDOW_MS);
  const byAccount = rateLimit(`admin-login:account:${email}`, 8, LOGIN_WINDOW_MS);
  if (!byClient.ok || !byAccount.ok) {
    return { status: "error", message: "Too many attempts. Please wait a few minutes and try again." };
  }

  try {
    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const user = rows[0];
    const passwordOk = await verifyPassword(password, user ? user.passwordHash : await getDummyHash());
    if (!user || !passwordOk) {
      return { status: "error", message: INVALID_CREDENTIALS };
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
