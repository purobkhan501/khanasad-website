import { getRssArticles, getSiteSettings } from "@/lib/queries";
import { absoluteUrl, stripHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "bn";
  const [settings, articles] = await Promise.all([getSiteSettings(), getRssArticles(locale, 25)]);

  const siteName = locale === "bn" ? settings.siteNameBn : settings.siteNameEn;
  const description = locale === "bn" ? settings.seoDescriptionBn : settings.seoDescriptionEn;
  const feedUrl = absoluteUrl(locale === "en" ? "/rss.xml?locale=en" : "/rss.xml");
  const channelUrl = absoluteUrl(`/${locale}/writings`);
  const lastBuildDate = articles[0]?.publishedAt ?? new Date();

  const items = articles
    .map((article) => {
      const link = absoluteUrl(`/${locale}/writings/${article.slug}`);
      const published = article.publishedAt ?? article.updatedAt;
      const summary = stripHtml(article.excerpt || article.subtitle || article.title).slice(0, 600);
      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${published.toUTCString()}</pubDate>
      ${article.categoryName ? `<category>${escapeXml(article.categoryName)}</category>` : ""}
      <description>${escapeXml(summary)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${escapeXml(channelUrl)}</link>
    <description>${escapeXml(description ?? "")}</description>
    <language>${locale === "bn" ? "bn-BD" : "en"}</language>
    <lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <copyright>© ${new Date().getFullYear()} ${escapeXml(siteName)}</copyright>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
