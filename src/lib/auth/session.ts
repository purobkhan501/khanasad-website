import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { and, eq, gt } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { sessions, users } from "@/lib/db/schema";
import type { User } from "@/lib/db/schema";

export const SESSION_COOKIE = "asad_session";
const SESSION_DAYS = 7;

export type SafeUser = Pick<User, "id" | "name" | "email" | "role">;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Secure cookies must follow the public site protocol, not the Node environment.
 * `next start` runs in production mode over plain HTTP on localhost, where a
 * Secure cookie would be silently discarded; a real deployment sets SITE_URL to
 * https and gets a Secure cookie automatically.
 */
function useSecureCookies(): boolean {
  const siteUrl = process.env.SITE_URL;
  if (siteUrl) return siteUrl.startsWith("https://");
  return process.env.NODE_ENV === "production";
}

export async function createSession(userId: string, userAgent?: string | null): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await db.insert(sessions).values({
    tokenHash: hashToken(token),
    userId,
    userAgent: userAgent?.slice(0, 400) ?? null,
    expiresAt,
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: useSecureCookies(),
    expires: expiresAt,
    path: "/",
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  }
  jar.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        expiresAt: sessions.expiresAt,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
      .limit(1);

    const row = rows[0];
    if (!row) return null;
    return { id: row.id, name: row.name, email: row.email, role: row.role };
  } catch {
    return null;
  }
});

export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requireAdmin(): Promise<SafeUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/admin?error=forbidden");
  return user;
}

export async function requirePermission(roles: SafeUser["role"][]): Promise<SafeUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/admin?error=forbidden");
  return user;
}

export async function getRequestContext(): Promise<{ ip: string; userAgent: string | null }> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  const ip = process.env.TRUST_PROXY === "true" && forwarded ? forwarded.split(",")[0].trim() : "local";
  return { ip, userAgent: h.get("user-agent") };
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(`${ip}:${process.env.SITE_URL ?? "asad"}`).digest("hex").slice(0, 32);
}
