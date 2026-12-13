import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { subscribers } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { csvEscape } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const rows = await db
    .select({
      email: subscribers.email,
      locale: subscribers.locale,
      status: subscribers.status,
      createdAt: subscribers.createdAt,
      unsubscribedAt: subscribers.unsubscribedAt,
    })
    .from(subscribers)
    .orderBy(asc(subscribers.createdAt));

  const header = ["email", "language", "status", "subscribed_at", "unsubscribed_at"].join(",");
  const body = rows
    .map((row) =>
      [
        csvEscape(row.email),
        csvEscape(row.locale),
        csvEscape(row.status),
        csvEscape(row.createdAt.toISOString()),
        csvEscape(row.unsubscribedAt?.toISOString() ?? ""),
      ].join(","),
    )
    .join("\r\n");

  const csv = `\uFEFF${header}\r\n${body}\r\n`;
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="subscribers-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
