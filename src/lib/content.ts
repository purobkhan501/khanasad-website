import sanitizeHtml from "sanitize-html";
import { stripHtml } from "@/lib/utils";

export type TocItem = { id: string; text: string; level: 2 | 3 };

const allowedTags = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "h2",
  "h3",
  "h4",
  "hr",
  "figure",
  "figcaption",
  "img",
  "code",
  "pre",
  "span",
  "div",
];

export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading", "decoding"],
      span: ["class"],
      div: ["class"],
      "*": ["id"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? "#";
        const external = /^https?:\/\//i.test(href);
        // Any link that opens a new tab must not be able to reach back into this page.
        const opensNewTab = external || attribs.target === "_blank";
        const attributes = { ...attribs };
        if (!opensNewTab) delete attributes.target;
        return {
          tagName,
          attribs: {
            ...attributes,
            ...(opensNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {}),
          },
        };
      },
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          alt: attribs.alt ?? "",
          loading: "lazy",
          decoding: "async",
        },
      }),
    },
    exclusiveFilter: (frame) => frame.tag === "img" && !frame.attribs.src,
  });
}

/**
 * Adds stable ids to headings and returns a table of contents.
 * Heading ids are index-based so Bangla text never has to be transliterated.
 */
export function withTableOfContents(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  let index = 0;

  const output = html.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, level, attrs, inner) => {
    const id = `section-${++index}`;
    const text = stripHtml(inner);
    if (!text) return match;
    toc.push({ id, text, level: Number(level) as 2 | 3 });
    const cleanAttrs = String(attrs).replace(/\sid="[^"]*"/gi, "");
    return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
  });

  return { html: output, toc };
}

export function prepareArticleContent(html: string): { html: string; toc: TocItem[] } {
  return withTableOfContents(sanitizeArticleHtml(html));
}

export function plainText(html: string): string {
  return stripHtml(html);
}
