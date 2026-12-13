"use server";

import { randomBytes } from "node:crypto";
import { and, eq, inArray, lte } from "drizzle-orm";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { articles, comments, contactMessages, subscribers } from "@/lib/db/schema";
import { getRequestContext, hashIp } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { isLocale } from "@/lib/i18n";

export type FormState = {
  status: "idle" | "success" | "error";
  code?: "invalid" | "rate" | "server" | "already";
};

const emailSchema = z
  .string()
  .trim()
  .min(3)
  .max(254)
  .email()
  .transform((v) => v.toLowerCase());

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  subject: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(10).max(5000),
  locale: z.string().optional(),
  website: z.string().max(0).optional().default(""),
});

const newsletterSchema = z.object({
  email: emailSchema,
  locale: z.string().optional(),
  consent: z.string().optional(),
  website: z.string().max(0).optional().default(""),
});

const commentSchema = z.object({
  articleId: z.string().uuid(),
  name: z.string().trim().min(2).max(80),
  email: emailSchema,
  body: z.string().trim().min(3).max(3000),
  website: z.string().max(0).optional().default(""),
});

export async function submitContact(prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", code: "invalid" };
  if (parsed.data.website) return { status: "success" };

  const { ip, userAgent } = await getRequestContext();
  const limiter = rateLimit(`contact:${hashIp(ip)}`, 4, 60 * 60 * 1000);
  if (!limiter.ok) return { status: "error", code: "rate" };

  try {
    await db.insert(contactMessages).values({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject || null,
      message: parsed.data.message,
      ipHash: hashIp(ip),
    });
    console.info(`[contact] new message (${userAgent ? "web" : "unknown"})`);
    return { status: "success" };
  } catch {
    return { status: "error", code: "server" };
  }
}

export async function subscribeNewsletter(prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = newsletterSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", code: "invalid" };
  if (parsed.data.website) return { status: "success" };
  if (parsed.data.consent !== "on") return { status: "error", code: "invalid" };

  const { ip } = await getRequestContext();
  const limiter = rateLimit(`newsletter:${hashIp(ip)}`, 6, 60 * 60 * 1000);
  if (!limiter.ok) return { status: "error", code: "rate" };

  try {
    const token = randomBytes(24).toString("base64url");
    const locale = isLocale(parsed.data.locale) ? parsed.data.locale : "bn";
    const inserted = await db
      .insert(subscribers)
      .values({ email: parsed.data.email, locale, token, status: "ACTIVE" })
      .onConflictDoNothing()
      .returning({ id: subscribers.id });

    if (inserted.length === 0) {
      const existing = await db
        .select({ status: subscribers.status })
        .from(subscribers)
        .where(eq(subscribers.email, parsed.data.email))
        .limit(1);
      if (existing[0]?.status === "UNSUBSCRIBED") {
        await db
          .update(subscribers)
          .set({ status: "ACTIVE", unsubscribedAt: null })
          .where(eq(subscribers.email, parsed.data.email));
        return { status: "success" };
      }
      return { status: "success", code: "already" };
    }

    revalidatePath("/admin/subscribers");
    return { status: "success" };
  } catch {
    return { status: "error", code: "server" };
  }
}

export async function submitComment(prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = commentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", code: "invalid" };
  if (parsed.data.website) return { status: "success" };

  const { ip } = await getRequestContext();
  const limiter = rateLimit(`comment:${hashIp(ip)}`, 8, 60 * 60 * 1000);
  if (!limiter.ok) return { status: "error", code: "rate" };

  try {
    const articleRows = await db
      .select({ id: articles.id, allowComments: articles.allowComments })
      .from(articles)
      .where(
        and(
          eq(articles.id, parsed.data.articleId),
          inArray(articles.status, ["PUBLISHED", "SCHEDULED"]),
          lte(articles.publishedAt, new Date()),
        ),
      )
      .limit(1);
    const article = articleRows[0];
    if (!article || !article.allowComments) return { status: "error", code: "invalid" };

    await db.insert(comments).values({
      articleId: article.id,
      name: parsed.data.name,
      email: parsed.data.email,
      body: parsed.data.body,
      ipHash: hashIp(ip),
    });
    revalidatePath("/admin/comments");
    return { status: "success" };
  } catch {
    return { status: "error", code: "server" };
  }
}
