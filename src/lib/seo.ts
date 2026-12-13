import "server-only";
import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { absoluteUrl, pathFor } from "@/lib/utils";

const OG_LOCALE = { bn: "bn_BD", en: "en_US" } as const;

export function buildMetadata(options: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  siteName: string;
  image?: string | null;
  type?: "website" | "article" | "profile";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  authors?: string[];
  keywords?: string[];
  noindex?: boolean;
  absoluteTitle?: boolean;
  /** Locales that have a real published translation. Defaults to both. */
  availableLocales?: Locale[];
}): Metadata {
  const {
    locale,
    path,
    title,
    description,
    siteName,
    image,
    type = "website",
    publishedTime,
    modifiedTime,
    authors,
    keywords,
    noindex,
    absoluteTitle,
    availableLocales,
  } = options;

  const bnUrl = absoluteUrl(pathFor("bn", path));
  const enUrl = absoluteUrl(pathFor("en", path));
  const canonical = locale === "bn" ? bnUrl : enUrl;
  const ogImage = absoluteUrl(image || "/images/og-default.png");
  const otherLocale: Locale = locale === "bn" ? "en" : "bn";
  const available = new Set<Locale>(
    availableLocales?.length ? availableLocales : (["bn", "en"] as Locale[]),
  );
  available.add(locale);

  const languages: Record<string, string> = {};
  if (available.has("bn")) languages.bn = bnUrl;
  if (available.has("en")) languages.en = enUrl;
  languages["x-default"] = languages.bn ?? languages.en;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: {
      canonical,
      languages,
    },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type,
      locale: OG_LOCALE[locale],
      ...(available.has(otherLocale) ? { alternateLocale: OG_LOCALE[otherLocale] } : {}),
      url: canonical,
      siteName,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: siteName }],
      ...(type === "article" ? { publishedTime, modifiedTime, authors } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
