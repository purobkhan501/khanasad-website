# Azizur Rahman Khan Asad — Literary Archive

A bilingual (Bangla-first, English second) official author website and editorial CMS for the
writer **Azizur Rahman Khan Asad**. The site is designed as a quiet, book-like archive: warm
paper, charcoal type, muted olive and burgundy, generous margins, and almost no decorative noise.

> **Launch status.** The application, database, public site, admin workspace, SEO and security
> foundations are complete. The *content* is deliberately incomplete. Seed articles are
> clearly labelled editorial notes written by “সম্পাদনা দপ্তর”, not the author's own writing.
> Gallery photographs are placeholders. No biography, publication, position, quotation or
> portrait has been invented. Replace seed material only with verified text and images supplied
> or approved by the author's family.

---

## Contents

- [Stack](#stack)
- [What is included](#what-is-included)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Using the CMS](#using-the-cms)
- [Content and authenticity rules](#content-and-authenticity-rules)
- [Project structure](#project-structure)
- [Database](#database)
- [SEO](#seo)
- [Security notes](#security-notes)
- [Scripts](#scripts)
- [Testing](#testing)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)
- [Credits and licences](#credits-and-licences)

---

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15.5 (App Router, Server Actions), React 19, TypeScript |
| Styling | Tailwind CSS 3.4, custom serif/sans pairing (Noto Serif/Sans Bengali + English serif) |
| Database | PostgreSQL. Locally the same PostgreSQL engine runs embedded through PGlite; production can use a managed PostgreSQL server |
| ORM | Drizzle ORM + Drizzle Kit migrations |
| Editing | Tiptap 3 (Bangla and English body editors, independent HTML) |
| Images | Sharp re-encoding to WebP, magic-byte validation, 10 MB limit, 2200 px maximum |
| Validation | Zod (public forms) + explicit server-side validation (admin) |
| Sanitising | sanitize-html with a conservative article allow-list |
| Motion | Framer Motion (subtle entrance and reading progress only) |
| Icons | Lucide |

There is no external CMS, authentication provider or analytics service. Sessions are stored in
the database and protected with an HttpOnly cookie.

---

## What is included

### Public site

- `/bn` and `/en` — bilingual home page with featured writing, latest articles, books,
  gallery preview, archive statement and newsletter panel.
- `/{locale}/about` — author profile built only from fields that have been filled in. Empty
  sections are omitted rather than filled with guesses.
- `/{locale}/writings` — archive with full-text search, category/tag filters, sort order and
  pagination.
- `/{locale}/writings/[slug]` — article page with table of contents, reading progress, share
  and copy actions, print styles, related writing, previous/next navigation and moderated
  comments.
- `/{locale}/books` — verified bibliography with empty state.
- `/{locale}/gallery` — filterable gallery with accessible lightbox and placeholder labels.
- `/{locale}/contact` — real contact form writing to the database, plus verified public details.
- RSS (`/rss.xml`), sitemap (`/sitemap.xml`), robots (`/robots.txt`), web manifest and
  generated icons.
- Root `/` redirects permanently to `/bn`. Unprefixed paths redirect into the Bangla site.
- Light/dark themes, keyboard navigation, skip link, visible focus states, reduced-motion
  support and print typography.

### Admin workspace

- `/admin/login` — email/password sign-in, rate limited, database-backed sessions.
- `/admin` — dashboard with content, moderation and subscriber statistics.
- `/admin/articles` — list, search, status filter, feature toggle, delete.
- `/admin/articles/new`, `/admin/articles/[id]` — bilingual article editor with independent
  BN/EN publication switches, categories, tags, cover image plus alt text and credit, source
  provenance, editorial-note flag, draft/published/scheduled status and publication date.
- `/admin/categories`, `/admin/tags` — create, rename, re-slug, reorder and delete.
- `/admin/books` — bibliography CRUD with cover image, publisher, year and purchase link.
- `/admin/gallery` — photograph CRUD with alt text, captions, credit, category, date and
  placeholder flag.
- `/admin/comments` — approve, unapprove, mark spam, restore and delete.
- `/admin/messages` — read public contact messages, mark read, archive, reply by mail client,
  delete.
- `/admin/subscribers` — status filter, unsubscribe/reactivate, delete, UTF-8 CSV export.
- `/admin/profile` — author identity, biography, journey, philosophy, background, portrait,
  contact email.
- `/admin/settings` — site names, taglines, homepage copy, archive notice, newsletter panel,
  SEO defaults, footer copy, contact email and default social image.
- `/admin/social-links` — verified profiles only, visibility and ordering.
- `/admin/users` — administrators only. Create editors, change roles, reset passwords, delete
  accounts. The last administrator and the current account are protected.

Admin labels and notices are English; public content is fully bilingual. The admin workspace
uses a fixed warm light surface so that public light/dark mode never affects editing.

---

## Quick start

Requirements:

- Node.js 20 LTS or newer (Next.js 15.5 requires at least 18.18).
- npm 10+.

```bash
npm install
```

Create the environment file. On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS/Linux:

```bash
cp .env.example .env
```

Set a real `ADMIN_PASSWORD` in `.env` *before the first database setup*, then run:

```bash
npm run db:setup
npm run dev
```

Open:

- Public site — <http://localhost:3000>
- Bangla — <http://localhost:3000/bn>
- English — <http://localhost:3000/en>
- Admin — <http://localhost:3000/admin>

The development seed creates one administrator. The default values in `.env.example` are:

```text
editor@asad.local
AsadArchive!2026
```

> **Change this password before the site is exposed to anyone.** Sign in, open **Users & roles**
> and set a new password. Keep `ADMIN_PASSWORD` in `.env` in sync only for local reseeding;
> never commit the real production password.

`npm run dev` and `npm run build` both run `npm run db:setup` first. Setup is idempotent: it
applies pending migrations and inserts the initial archive only when records are missing. It
does not overwrite edited content.

---

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `SITE_URL` | Yes | Public origin, no trailing slash. Used for canonical URLs, sitemap, RSS, JSON-LD and social previews. Set to `https://…` in production. The session cookie is marked `Secure` when this starts with `https://`. |
| `PGLITE_PATH` | Local only | Directory for the embedded PostgreSQL data. Default `./data/pglite`. |
| `ADMIN_EMAIL` | First setup | Email for the seeded administrator. |
| `ADMIN_PASSWORD` | First setup | Password for the seeded administrator. Minimum 10 characters recommended. |
| `ADMIN_NAME` | First setup | Display name for the seeded administrator. |
| `UPLOAD_DIR` | No | Persistent upload directory, default `./data/uploads`. Files are served through the authenticated-by-policy `/uploads/*` route, not statically from `public/`. |
| `TRUST_PROXY` | No | Set to `true` only behind a trusted reverse proxy so rate limiting can read `x-forwarded-for`. |

Never commit `.env`. `.env.example` contains only placeholder/local values.

The media uploads and PGlite folder are runtime data. Back them up; they are not source code.

---

## Using the CMS

### Articles and translations

1. Open **Articles → New article**.
2. Write the Bangla version. Its title is always required; a published or scheduled article
   also needs a Bangla body.
3. Switch to the **English** tab only if a real English version exists. English is optional and
   is never generated automatically. A record with no English translation simply has no English
   public page and is skipped in the English archive.
4. Choose a category, tags, cover image, alt text and credit.
5. Use **Source address** and **Source label** to record where the text or publication data was
   verified. Use the editorial-note flag when the record is archive commentary, not the author's
   original writing.
6. Choose **Draft**, **Published** or **Scheduled**.

Slugs use lowercase Latin letters, numbers and single hyphens. Bangla titles can have Bangla
slugs only if you type them; the public URL then contains Bangla characters. For predictable
links, provide a transliterated Latin slug.

### Publication dates and scheduling

- `Draft` is invisible everywhere except the admin.
- `Published` appears immediately. A publication date can be set for historical records; dates
  more than five minutes in the future are rejected.
- `Scheduled` requires a future date and time. It becomes public automatically when that time
  passes because public queries require `status IN ('PUBLISHED','SCHEDULED')` **and**
  `published_at <= now()`. No cron job is needed.
- To unpublish without deleting, change the status to Draft.

### Categories and tags

Categories are the permanent shelves of the archive and appear in the public filter. Tags are
cross-cutting labels. Both have Bangla and English names and a slug. Deleting a category keeps
its articles but removes their category assignment. Deleting a tag removes it from articles.

### Books

Add a book only when the title, author attribution, publisher or edition can be checked against
a physical copy, the publisher or another reliable record. It is better to show the honest empty
shelf than an invented bibliography. A book requires both a Bangla and an English title; other
fields are optional.

### Gallery and portraits

Every photograph needs Bangla and English alt text. Upload only images you have the right to
publish. Record the photographer/licence and a credit link. If the image is a stock or generated
stand-in, leave **This is a placeholder photograph** checked; the public gallery labels it
clearly. Never present an unrelated face as the author.

### Comments

Comments are held as `PENDING` and are invisible until approved. Mark abuse as `SPAM` rather than
deleting it immediately, so the decision remains auditable. Deleting is permanent.

### Messages and subscribers

Contact messages are stored in the database; the admin can open them in the default mail client.
There is no outbound email service. Subscribers are stored with consent and can be exported as
CSV for an external mailing tool. Exporting does not send anything by itself.

### Users and roles

- `ADMIN` can manage users, roles, passwords, settings and all content.
- `EDITOR` can manage content and moderation but cannot open user management.
- The current account cannot delete itself.
- The system refuses to delete the last administrator.
- There is no password-reset email. An administrator sets a new password in **Users & roles**
  and passes it on through a secure channel.

---

## Content and authenticity rules

These rules are part of the product, not decoration:

1. **No invented biography, bibliography, position, quotation or award.** Leave uncertain fields
   empty. The public site omits empty sections.
2. **No automatic translation.** Bangla and English are independent records. If an English
   version does not exist, it is not shown.
3. **No stock or AI portrait presented as the author.** Placeholder images carry a visible label
   and must be replaced with family-approved photographs.
4. **Preserve dates and wording** as they appear in the verified source. Do not silently
   modernise or “improve” original writing.
5. **Record provenance.** Use the source fields and image credit fields.
6. **Seed articles are not the author's work.** They are editorial notes about building the
   archive, bylined “সম্পাদনা দপ্তর”. Replace them with real writing or delete them before
   launch.
7. **Review the seeded profile before launch.** The seed contains an identity line and a short
   neutral biography. Confirm every sentence with the family; otherwise empty the field.

The only verified public social profile in the initial archive is the Facebook page
`https://www.facebook.com/share/1DxtwQCPTr/`. Automated access to Facebook was blocked by a login
wall, so no Facebook posts or photographs were imported. Add more only after the owner confirms
them.

---

## Project structure

```text
src/
  actions/                  server actions: auth, articles, taxonomy, books, gallery, site, moderation
  app/
    (site)/[locale]/        public bilingual pages and layouts
    (admin)/admin/          login and authenticated admin workspace
    api/admin/upload/       authenticated image upload
    api/admin/subscribers/  CSV export
    rss.xml/ sitemap.ts     syndication and search-engine routes
    globals.css             design tokens, article typography, admin styles
  components/
    site/                   public UI: header, footer, cards, forms, lightbox, TOC, motion
    admin/                  editors, fields, image upload, state forms, sidebar, dashboard UI
  lib/
    db/                     Drizzle schema, lazy PostgreSQL connection
    auth/                   password hashing, sessions, guards
    admin/                  admin queries and shared types
    content.ts              HTML sanitising, excerpts, TOC helpers
    queries.ts              public data access
    seo.ts                  metadata and JSON-LD helpers
    i18n.ts                 dictionary and locale helpers
    constants.ts            site defaults
drizzle/                    SQL migrations
scripts/setup-db.ts         migrate + seed
scripts/seed.ts             idempotent launch content
scripts/prepare-assets.ts   one-off asset conversion
public/                     images, icons, manifest assets, uploads
data/pglite/                local database (generated, not committed)
```

---

## Database

The schema has 15 tables:

`users`, `sessions`, `categories`, `tags`, `articles`, `article_translations`, `article_tags`,
`books`, `gallery_images`, `comments`, `contact_messages`, `subscribers`, `social_links`,
`site_settings`, `author_profile`.

Key decisions:

- One article record has one slug and **two optional translation rows**.
- Each translation has its own title, excerpt, body, reading time, SEO fields and publication
  switch.
- Article status and publication date live on the article, not the translation.
- Tags use an explicit join table.
- Sessions store only a SHA-256 hash of the token; the raw token exists only in the cookie.
- Settings and profile are single-row tables with fixed ids (`main`).

Local development uses PGlite, an embedded build of PostgreSQL. Its data lives in
`data/pglite/`. It is a real single-process Postgres, not SQLite. Migrations in `drizzle/` are
ordinary PostgreSQL SQL and can be applied to a managed server. See
[DEPLOYMENT.md](./DEPLOYMENT.md) for the migration path.

`npm run db:generate` creates a new migration after a schema change. Review the generated SQL,
commit it, then run `npm run db:setup`.

`npm run db:studio` opens Drizzle Studio. It is a local inspection tool and is not exposed by
the application.

---

## SEO

- Per-page titles and descriptions in both languages, with canonical URLs built from `SITE_URL`.
- Open Graph and Twitter cards, using the article cover or the configured default image.
- `hreflang` alternates for `bn`, `en` and `x-default`; a language is only advertised when that
  translation actually exists and is published.
- JSON-LD: `Person`, `WebSite`, `Article`, `Book`, `BreadcrumbList`, `ImageGallery` and
  `ContactPage`.
- Dynamic `sitemap.xml`, `robots.txt` and RSS feed generated from published records.
- Bangla typography and `lang` attributes on both public versions.
- Drafts, scheduled records before their time and unpublished translations are excluded.

The canonical origin must be correct in production. A wrong `SITE_URL` produces wrong canonical
and social URLs even though the pages render.

---

## Security notes

- Passwords use `scrypt` (N=16384, r=8, p=1) with a random 16-byte salt and constant-time
  comparison.
- Session tokens are 32 random bytes, stored only as SHA-256 hashes. Cookies are `HttpOnly`,
  `SameSite=Lax`, path `/`, seven-day expiry, and `Secure` whenever `SITE_URL` is HTTPS.
- Middleware guards `/admin` for a fast cookie check; every protected layout/page additionally
  calls `requireUser()` or `requireAdmin()` against the database, so a forged cookie is useless.
- Roles are enforced server-side in actions, not only hidden in the UI.
- Public forms validate with Zod, use a honeypot, trim input and are rate limited.
- Admin actions validate UUIDs, slugs, URLs, asset paths, dates and ownership of all uploaded
  paths. HTML is sanitised on save.
- Uploads are checked by magic bytes (not just MIME type or extension), re-encoded through Sharp
  to WebP, capped at 10 MB and 2200 px, and written under `data/uploads/YYYY/MM`. A route handler
  serves them; the directory is outside `public/` so files do not depend on the build-time static
  manifest and can be added while the server is running.
- Security headers include CSP, `X-Content-Type-Options`, `X-Frame-Options`, referrer policy and
  a restrictive permissions policy. CSP currently permits inline styles/inline scripts because
  Next.js and the editor require them; tighten with nonces if the deployment allows.
- No secrets are exposed to the client. The database, password hashes and session table are
  server-only.

Caveats for scale: the rate limiter is in-process and resets on restart; it is appropriate for a
single-instance literary site. A multi-instance deployment should move rate limiting to Redis and
sessions remain fine in Postgres. CSRF protection relies on Next.js Server Action origin checks
and `SameSite=Lax` cookies.

---

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Migrate/seed, then start the development server |
| `npm run build` | Migrate/seed, then create a production build |
| `npm start` | Start the built production server |
| `npm run typecheck` | TypeScript with `--noEmit` |
| `npm run db:setup` | Apply migrations and run the idempotent seed |
| `npm run db:generate` | Generate a Drizzle migration from schema changes |
| `npm run db:studio` | Open Drizzle Studio |

---

## Testing

The current verification pass covered:

- Public routes in both languages, article pages, archive search/filter, books, gallery,
  contact, RSS, sitemap, robots, 404 handling.
- Admin sign-in and session persistence.
- Every admin route rendered without a runtime error.
- Article create, save, Tiptap content persistence, draft invisibility and delete.
- Category and tag create/delete, including inline editing.
- Book create, public visibility and delete.
- Gallery upload through the real upload API, public placeholder label, gallery CRUD and delete.
- Contact message submission and read/archive/delete.
- Newsletter subscription, unsubscribe and delete.
- Comment submission, approval, public visibility and delete.
- User creation, password reset, role change, account deletion.
- A clean production build with no PGlite worker crashes.

A repeatable manual smoke checklist:

1. `npm run typecheck`
2. `npm run build`
3. `npm start`
4. Open `/bn`, `/en`, both article locales, archive filters, books, gallery, contact.
5. Sign in, save a draft, confirm its public URL is 404, delete it.
6. Submit a contact message and a comment; moderate both in admin.
7. Subscribe and export the CSV.
8. Upload an image, check the WebP file under `data/uploads/YYYY/MM`, then delete the record.
9. Check `/sitemap.xml` and `/rss.xml` contain only public records.

Automated browser tests are not included; the smoke pass was performed manually against the
production build.

---

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the full checklist. The short version:

1. Provision a Node 20 host with a persistent disk.
2. Set `SITE_URL=https://your-domain`, a real `ADMIN_EMAIL`/`ADMIN_PASSWORD`, and keep
   `UPLOAD_DIR` inside `public/` or on a mounted persistent volume.
3. Run `npm ci`, `npm run build`, then `npm start` behind HTTPS.
4. Back up the database directory and uploaded files.
5. Replace local PGlite/uploads with managed PostgreSQL and object storage before running more
   than one instance.

Do not deploy the seeded password. Do not expose `data/` or `.env` through the web server.

---

## Known limitations

- **Archive content is intentionally incomplete.** Facebook was not machine-scraped; the family
  must supply authentic posts, photographs and publication details.
- **Seeded biography needs owner confirmation.** The archive cannot verify private life details.
- **PGlite is single-instance.** It is ideal for local review and a single small VPS, not for
  horizontal scaling or serverless.
- **Uploads are local files.** They need a persistent volume or a switch to object storage.
- **No outbound email.** Contact replies use the editor's mail client; newsletter export is a
  CSV. No password-reset email exists.
- **No external spam service.** Honeypot, validation and rate limiting only.
- **No analytics or tracking.** This is deliberate for a literary archive.
- **Placeholder images remain.** They are labelled and must be replaced with licensed,
  family-approved photographs.
- **Tiptap is intentionally simple.** Paragraphs, headings 2–3, lists, quotes, bold, italic and
  images. No tables, embeds or arbitrary HTML.

---

## Credits and licences

- Author content and name: the author and his family. All rights reserved.
- Placeholder photography: Unsplash and Wikimedia Commons contributors, credited in the database
  and public gallery. Wikimedia images carry their licence and source link. Unsplash
  placeholders are generic stand-ins and should be replaced or individually recredited before
  launch.
- Typefaces: Noto Serif Bengali, Noto Sans Bengali and the English serif/sans families are loaded
  through `next/font`; their licences are those of the font projects (SIL Open Font License for
  Noto).
- Application code: built for this archive. No third-party content is presented as the author's.

If a rights holder asks for a change, the editorial fields and uploads make it possible to
replace or remove an image without touching code.
