import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const localeEnum = pgEnum("locale", ["bn", "en"]);
export const roleEnum = pgEnum("user_role", ["ADMIN", "EDITOR"]);
export const articleStatusEnum = pgEnum("article_status", ["DRAFT", "PUBLISHED", "SCHEDULED"]);
export const commentStatusEnum = pgEnum("comment_status", ["PENDING", "APPROVED", "SPAM"]);
export const messageStatusEnum = pgEnum("message_status", ["NEW", "READ", "ARCHIVED"]);
export const subscriberStatusEnum = pgEnum("subscriber_status", ["ACTIVE", "PENDING", "UNSUBSCRIBED"]);
export const galleryCategoryEnum = pgEnum("gallery_category", [
  "PORTRAIT",
  "EVENTS",
  "PUBLICATIONS",
  "PERSONAL",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: roleEnum("role").notNull().default("EDITOR"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("users_email_unique").on(table.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tokenHash: text("token_hash").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    userAgent: text("user_agent"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sessions_token_hash_unique").on(table.tokenHash),
    index("sessions_user_idx").on(table.userId),
  ],
);

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    nameBn: text("name_bn").notNull(),
    nameEn: text("name_en").notNull(),
    descriptionBn: text("description_bn"),
    descriptionEn: text("description_en"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("categories_slug_unique").on(table.slug)],
);

export const tags = pgTable(
  "tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    nameBn: text("name_bn").notNull(),
    nameEn: text("name_en").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("tags_slug_unique").on(table.slug)],
);

export const articles = pgTable(
  "articles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    coverImage: text("cover_image"),
    coverAltBn: text("cover_alt_bn"),
    coverAltEn: text("cover_alt_en"),
    coverCredit: text("cover_credit"),
    coverCreditUrl: text("cover_credit_url"),
    categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    status: articleStatusEnum("status").notNull().default("DRAFT"),
    featured: boolean("featured").notNull().default(false),
    allowComments: boolean("allow_comments").notNull().default(true),
    sourceUrl: text("source_url"),
    sourceLabel: text("source_label"),
    isPlaceholder: boolean("is_placeholder").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("articles_slug_unique").on(table.slug),
    index("articles_status_published_idx").on(table.status, table.publishedAt),
  ],
);

export const articleTranslations = pgTable(
  "article_translations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    excerpt: text("excerpt"),
    content: text("content").notNull(),
    byline: text("byline"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    readingMinutes: integer("reading_minutes").notNull().default(1),
    published: boolean("published").notNull().default(true),
  },
  (table) => [
    uniqueIndex("article_translation_article_locale_unique").on(table.articleId, table.locale),
    index("article_translation_locale_idx").on(table.locale),
  ],
);

export const articleTags = pgTable(
  "article_tags",
  {
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.articleId, table.tagId] })],
);

export const books = pgTable("books", {
  id: uuid("id").primaryKey().defaultRandom(),
  titleBn: text("title_bn").notNull(),
  titleEn: text("title_en").notNull(),
  subtitleBn: text("subtitle_bn"),
  subtitleEn: text("subtitle_en"),
  descriptionBn: text("description_bn"),
  descriptionEn: text("description_en"),
  coverImage: text("cover_image"),
  publisherBn: text("publisher_bn"),
  publisherEn: text("publisher_en"),
  year: integer("year"),
  purchaseUrl: text("purchase_url"),
  featured: boolean("featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const galleryImages = pgTable(
  "gallery_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    src: text("src").notNull(),
    altBn: text("alt_bn").notNull(),
    altEn: text("alt_en").notNull(),
    captionBn: text("caption_bn"),
    captionEn: text("caption_en"),
    credit: text("credit"),
    creditUrl: text("credit_url"),
    category: galleryCategoryEnum("category").notNull().default("PERSONAL"),
    takenAt: date("taken_at"),
    isPlaceholder: boolean("is_placeholder").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    width: integer("width").notNull().default(1600),
    height: integer("height").notNull().default(1200),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("gallery_category_idx").on(table.category)],
);

export const authorProfile = pgTable("author_profile", {
  id: text("id").primaryKey().default("main"),
  nameBn: text("name_bn").notNull(),
  nameEn: text("name_en").notNull(),
  identityBn: text("identity_bn"),
  identityEn: text("identity_en"),
  introBn: text("intro_bn"),
  introEn: text("intro_en"),
  bioBn: text("bio_bn"),
  bioEn: text("bio_en"),
  journeyBn: text("journey_bn"),
  journeyEn: text("journey_en"),
  philosophyBn: text("philosophy_bn"),
  philosophyEn: text("philosophy_en"),
  backgroundBn: text("background_bn"),
  backgroundEn: text("background_en"),
  publicationsBn: text("publications_bn"),
  publicationsEn: text("publications_en"),
  portraitImage: text("portrait_image"),
  portraitCaptionBn: text("portrait_caption_bn"),
  portraitCaptionEn: text("portrait_caption_en"),
  email: text("email"),
  locationBn: text("location_bn"),
  locationEn: text("location_en"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const socialLinks = pgTable("social_links", {
  id: uuid("id").primaryKey().defaultRandom(),
  platform: text("platform").notNull(),
  label: text("label").notNull(),
  url: text("url").notNull(),
  visible: boolean("visible").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey().default("main"),
  siteNameBn: text("site_name_bn").notNull(),
  siteNameEn: text("site_name_en").notNull(),
  taglineBn: text("tagline_bn"),
  taglineEn: text("tagline_en"),
  heroIntroBn: text("hero_intro_bn"),
  heroIntroEn: text("hero_intro_en"),
  statementBn: text("statement_bn"),
  statementEn: text("statement_en"),
  statementAttributionBn: text("statement_attribution_bn"),
  statementAttributionEn: text("statement_attribution_en"),
  archiveNoticeBn: text("archive_notice_bn"),
  archiveNoticeEn: text("archive_notice_en"),
  showArchiveNotice: boolean("show_archive_notice").notNull().default(true),
  newsletterTitleBn: text("newsletter_title_bn"),
  newsletterTitleEn: text("newsletter_title_en"),
  newsletterTextBn: text("newsletter_text_bn"),
  newsletterTextEn: text("newsletter_text_en"),
  footerNoteBn: text("footer_note_bn"),
  footerNoteEn: text("footer_note_en"),
  contactEmail: text("contact_email"),
  seoTitleBn: text("seo_title_bn"),
  seoTitleEn: text("seo_title_en"),
  seoDescriptionBn: text("seo_description_bn"),
  seoDescriptionEn: text("seo_description_en"),
  ogImage: text("og_image"),
  showNewsletter: boolean("show_newsletter").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    subject: text("subject"),
    message: text("message").notNull(),
    status: messageStatusEnum("status").notNull().default("NEW"),
    ipHash: text("ip_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    readAt: timestamp("read_at", { withTimezone: true }),
  },
  (table) => [index("contact_status_idx").on(table.status)],
);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    body: text("body").notNull(),
    status: commentStatusEnum("status").notNull().default("PENDING"),
    ipHash: text("ip_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    moderatedAt: timestamp("moderated_at", { withTimezone: true }),
  },
  (table) => [index("comments_article_status_idx").on(table.articleId, table.status)],
);

export const subscribers = pgTable(
  "subscribers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    locale: localeEnum("locale").notNull().default("bn"),
    status: subscriberStatusEnum("status").notNull().default("ACTIVE"),
    token: text("token").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("subscribers_email_unique").on(table.email),
    uniqueIndex("subscribers_token_unique").on(table.token),
  ],
);

export type User = typeof users.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type ArticleTranslation = typeof articleTranslations.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Tag = typeof tags.$inferSelect;
export type Book = typeof books.$inferSelect;
export type GalleryImage = typeof galleryImages.$inferSelect;
export type AuthorProfile = typeof authorProfile.$inferSelect;
export type SiteSettings = typeof siteSettings.$inferSelect;
export type SocialLink = typeof socialLinks.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type Subscriber = typeof subscribers.$inferSelect;
