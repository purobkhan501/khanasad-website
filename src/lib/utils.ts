import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatNumber(value: number, locale: "bn" | "en"): string {
  return locale === "bn" ? toBnDigits(value) : String(value);
}

/** The archive is edited and read in Bangladesh time, whatever time zone the server runs in. */
export const SITE_TIME_ZONE = "Asia/Dhaka";
const SITE_UTC_OFFSET = "+06:00"; // Bangladesh has no daylight saving time

/** Formats a date for an <input type="datetime-local"> in Bangladesh time. */
export function toSiteDateTimeInput(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SITE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Parses the value of an <input type="datetime-local"> as Bangladesh time. */
export function parseSiteDateTimeInput(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const isLocalInput = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(trimmed);
  const date = new Date(isLocalInput ? `${trimmed}${SITE_UTC_OFFSET}` : trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(date: Date | string | null | undefined, locale: "bn" | "en"): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: SITE_TIME_ZONE,
  }).format(d);
}

export function formatShortDate(date: Date | string | null | undefined, locale: "bn" | "en"): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: SITE_TIME_ZONE,
  }).format(d);
}

export function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function readingMinutes(html: string, locale: "bn" | "en" = "bn"): number {
  const text = stripHtml(html);
  const words = text.split(/\s+/).filter(Boolean).length;
  const wpm = locale === "bn" ? 165 : 220;
  return Math.max(1, Math.round(words / wpm));
}

export function excerptFromHtml(html: string, length = 190): string {
  const text = stripHtml(html);
  if (text.length <= length) return text;
  return `${text.slice(0, length).replace(/\s+\S*$/, "")}…`;
}

export function createSlug(input: string, fallback = "entry"): string {
  const slug = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
  return slug || fallback;
}

export function validSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length >= 2 && slug.length <= 90;
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trimEnd()}…`;
}

export function absoluteUrl(path = "/"): string {
  const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pathFor(locale: "bn" | "en", path = "/"): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

export function swapLocaleInPath(pathname: string, locale: "bn" | "en"): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] === "bn" || parts[0] === "en") {
    parts[0] = locale;
  } else {
    parts.unshift(locale);
  }
  return `/${parts.join("/")}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function csvEscape(value: string | null | undefined): string {
  let safe = value ?? "";
  // Spreadsheet apps treat cells that start with these characters as formulas.
  if (/^[=+\-@\t\r]/.test(safe)) safe = `'${safe}`;
  return `"${safe.replace(/"/g, '""')}"`;
}
