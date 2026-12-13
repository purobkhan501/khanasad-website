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
  } = options;

  const bnUrl = absoluteUrl(pathFor("bn", path));
  const enUrl = absoluteUrl(pathFor("en", path));
  const canonical = locale === "bn" ? bnUrl : enUrl;
  const ogImage = absoluteUrl(image || "/images/og-default.png");

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: {
      canonical,
      languages: {
        bn: bnUrl,
        en: enUrl,
        "x-default": bnUrl,
      },
    },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type,
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[locale === "bn" ? "en" : "bn"],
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
