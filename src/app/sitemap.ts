import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/queries";
import { absoluteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

const staticPaths: {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
}[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/writings", priority: 0.9, changeFrequency: "weekly" },
  { path: "/books", priority: 0.7, changeFrequency: "monthly" },
  { path: "/gallery", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of ["bn", "en"] as const) {
    for (const item of staticPaths) {
      entries.push({
        url: absoluteUrl(`/${locale}${item.path}`),
        lastModified: now,
        changeFrequency: item.changeFrequency,
        priority: item.priority,
        alternates: {
          languages: {
            bn: absoluteUrl(`/bn${item.path}`),
            en: absoluteUrl(`/en${item.path}`),
            "x-default": absoluteUrl(`/bn${item.path}`),
          },
        },
      });
    }
  }

  try {
    const rows = await getSitemapEntries();
    const bySlug = new Map<string, { updatedAt: Date; locales: Set<string> }>();
    for (const row of rows) {
      const existing = bySlug.get(row.slug);
      if (existing) {
        existing.locales.add(row.locale);
        if (row.updatedAt > existing.updatedAt) existing.updatedAt = row.updatedAt;
      } else {
        bySlug.set(row.slug, { updatedAt: row.updatedAt, locales: new Set([row.locale]) });
      }
    }

    for (const [slug, info] of bySlug) {
      for (const locale of info.locales) {
        entries.push({
          url: absoluteUrl(`/${locale}/writings/${slug}`),
          lastModified: info.updatedAt,
          changeFrequency: "monthly",
          priority: 0.7,
          alternates: {
            languages: {
              ...(info.locales.has("bn") ? { bn: absoluteUrl(`/bn/writings/${slug}`) } : {}),
              ...(info.locales.has("en") ? { en: absoluteUrl(`/en/writings/${slug}`) } : {}),
              "x-default": absoluteUrl(
                info.locales.has("bn") ? `/bn/writings/${slug}` : `/en/writings/${slug}`,
              ),
            },
          },
        });
      }
    }
  } catch {
    // The static pages are still useful if the database is not reachable.
  }

  return entries;
}
