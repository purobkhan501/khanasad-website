# Deployment guide

This document describes a safe, repeatable deployment of the archive. It assumes a single Node
process with a persistent disk to start, then explains how to move to managed PostgreSQL and
object storage when the site grows or runs on more than one instance.

The site can be deployed with the embedded PostgreSQL (PGlite) for a small single-instance
archive. For anything else — multiple instances, serverless hosting, managed backups — use a
managed PostgreSQL server. Do not run PGlite on an ephemeral filesystem.

---

## 1. Before you deploy

- [ ] Every seeded editorial note is replaced with verified writing, or clearly retained as an
      editorial note with the disclosure flag.
- [ ] The seeded author profile, identity line and biography have been confirmed by the family.
- [ ] All placeholder gallery images are replaced with licensed, approved photographs, or remain
      clearly labelled.
- [ ] `ADMIN_PASSWORD` is a unique, strong password. The default `AsadArchive!2026` is never used.
- [ ] `SITE_URL` is the real HTTPS origin, without a trailing slash.
- [ ] No `.env`, `data/`, raw source images or unpublished exports are exposed by the web server.
- [ ] A backup location exists for both the database and the upload directory (`data/uploads` by
      default).

---

## 2. Host requirements

- Node.js 20 LTS (or 22 LTS).
- npm 10+.
- A persistent disk for:
  - the database directory (`data/pglite` by default), or a managed PostgreSQL connection;
  - uploaded images (`public/uploads` by default).
- A reverse proxy with TLS (Caddy, nginx, Traefik, or a platform load balancer).
- At least 1 GB RAM for a comfortable build; the site is small but Next.js builds need headroom.

The app writes to disk only for the database (PGlite) and uploads. Everything else is read-only
application code. The build does **not** need database access: the connection is opened lazily on
the first request, so `next build` stays fast and does not lock PGlite.

---

## 3. First deployment (single instance, PGlite)

### 3.1 Install and configure

```bash
git clone <your-repository> asad-website
cd asad-website
npm ci
cp .env.example .env
```

Edit `.env`:

```dotenv
SITE_URL=https://archive.example.org
PGLITE_PATH=./data/pglite
ADMIN_EMAIL=owner@example.org
ADMIN_PASSWORD=<a long unique password>
ADMIN_NAME=Site Editor
UPLOAD_DIR=./data/uploads
TRUST_PROXY=true
```

`TRUST_PROXY=true` is correct only behind your own proxy. If the app is directly exposed, leave
it `false` so rate limiting cannot be spoofed with a forged `x-forwarded-for`.

### 3.2 Build and start

```bash
npm run build
npm start
```

`npm run build` runs migrations and the idempotent seed first. Set `PORT` if your platform needs
a non-default port:

```bash
PORT=3005 npm start
```

Sign in at `https://archive.example.org/admin`, confirm the dashboard renders, then immediately
open **Users & roles** and set a new administrator password. The password in `.env` is only used
when the seed first creates the account.

### 3.3 Reverse proxy

Caddy example:

```caddyfile
archive.example.org {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains"
        -Server
    }
}
```

nginx example:

```nginx
server {
    listen 443 ssl http2;
    server_name archive.example.org;

    ssl_certificate     /etc/letsencrypt/live/archive.example.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/archive.example.org/privkey.pem;

    client_max_body_size 12m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

The app already sets its own security headers. Do not add a second, conflicting CSP in the
proxy. If you add HSTS at the proxy, test HTTPS first.

### 3.4 systemd unit

```ini
[Unit]
Description=Asad literary archive
After=network.target

[Service]
Type=simple
User=asad
WorkingDirectory=/srv/asad-website
EnvironmentFile=/srv/asad-website/.env
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=5
KillSignal=SIGTERM
TimeoutStopSec=30

[Install]
WantedBy=multi-user.target
```

Then:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now asad-archive
```

---

## 4. Backups

### PGlite database

PGlite must not be copied while the process is writing. For a consistent backup:

1. Stop the app (`systemctl stop asad-archive`).
2. Copy `data/pglite/` to a timestamped destination.
3. Start the app again.

For a live database, use a managed PostgreSQL server and `pg_dump`. A filesystem snapshot of the
whole volume (database + uploads) is also acceptable if it is atomic and the app is quiesced or
the snapshot is crash-consistent.

### Uploads

Back up `data/uploads/` with the same schedule. Uploaded files are not in Git and are not
recreated from the database.

### Retention suggestion

- Daily database backup, 14-day retention.
- Weekly full backup of database + uploads, 8-week retention.
- One encrypted off-site copy.
- Test a restore before launch and after any schema change.

---

## 5. Updating the site

```bash
git pull --ff-only
npm ci
npm run typecheck
npm run build
sudo systemctl restart asad-archive
```

`npm run build` applies pending migrations. Read the generated SQL in `drizzle/` before
deploying. Take a backup first if the migration alters or drops data.

Smoke check after every deploy:

- `/bn`, `/en`, one article in each language, `/bn/books`, `/bn/gallery`, `/bn/contact`.
- `/admin/login` and the dashboard.
- `/sitemap.xml`, `/rss.xml`, `/robots.txt`.
- Upload one small image and then delete the gallery record.

---

## 6. Moving to managed PostgreSQL

PGlite is a full PostgreSQL engine, and the Drizzle migrations are ordinary PostgreSQL. The
application currently uses the PGlite driver. To use a managed server:

### 6.1 Provision

Create a PostgreSQL 15+ database and a user with rights to create tables and enums. Require TLS.
Note the connection string:

```text
postgres://asad:<password>@db.example.org:5432/asad?sslmode=require
```

### 6.2 Add a PostgreSQL driver

```bash
npm install postgres
```

Add it to `serverExternalPackages` in `next.config.ts`:

```ts
serverExternalPackages: ["@electric-sql/pglite", "postgres", "sharp", "sanitize-html"],
```

### 6.3 Make the connection selectable

Replace `src/lib/db/index.ts` with a version that prefers `DATABASE_URL`. A minimal shape:

```ts
import path from "node:path";
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import postgres from "postgres";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type PgliteDatabase = ReturnType<typeof drizzlePglite<typeof schema>>;

const globalForDb = globalThis as unknown as {
  __asadDb?: PgliteDatabase;
  __asadClient?: PGlite;
};

function createDatabase(): PgliteDatabase {
  if (process.env.DATABASE_URL) {
    const client = postgres(process.env.DATABASE_URL, {
      max: 10,
      prepare: false,
      ssl: "require",
    });
    return drizzlePostgres(client, { schema }) as unknown as PgliteDatabase;
  }

  const dataDir = path.resolve(process.env.PGLITE_PATH ?? "./data/pglite");
  mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  globalForDb.__asadClient = client;
  return drizzlePglite(client, { schema });
}

function getDatabase(): PgliteDatabase {
  if (globalForDb.__asadDb) return globalForDb.__asadDb;
  const instance = createDatabase();
  globalForDb.__asadDb = instance;
  return instance;
}

export const db: PgliteDatabase = new Proxy({} as PgliteDatabase, {
  get(_target, property) {
    const instance = getDatabase();
    const value = Reflect.get(instance, property);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export { schema };
```

The cast is not beautiful, but the Drizzle query API is the same. If you prefer strict typing,
define a union or use `PostgresJsDatabase<typeof schema>` consistently across the app.

### 6.4 Migrate and seed

Update `scripts/setup-db.ts` so that it uses `postgres` + `drizzle-orm/postgres-js/migrator`
when `DATABASE_URL` is set, and PGlite otherwise. The seed function already takes a Drizzle
database instance and does not depend on PGlite.

Update `drizzle.config.ts`:

```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://local",
  },
  strict: true,
  verbose: true,
});
```

Then:

```bash
DATABASE_URL='postgres://…' npm run db:setup
```

This applies every migration and seeds default settings/profile. The seed creates the first
administrator only if the `users` table is empty. If you already have content, **do not** export
and re-import the PGlite database blindly; migrate the schema first and then copy rows with a
controlled script, preserving UUIDs and timestamps.

### 6.5 Verify and cut over

- Start the app with `DATABASE_URL` set and `PGLITE_PATH` unused.
- Check a public article, the admin list, and one write operation.
- Confirm sessions work over HTTPS (the cookie is `Secure` because `SITE_URL` is HTTPS).
- Keep the PGlite directory as a read-only fallback until the managed database has been backed
  up and verified.

### 6.6 Connection pooling

Most managed providers offer a pooled connection string. Use it for the app if you expect
serverless or many short-lived connections. Keep a direct connection string for migrations.
Set the pool size conservatively (5–10) for a single small instance.

---

## 7. Object storage for uploads

Local uploads are fine on a VPS with a persistent volume. They are not fine on an ephemeral
filesystem, and multiple instances will not share files.

Options:

1. **Persistent volume** — mount a volume at `/srv/asad-website/data/uploads` (or anywhere
   outside the app bundle) and point `UPLOAD_DIR` at it. The `/uploads/*` route reads from that
   directory, so no rebuild or static manifest is involved.
2. **Object storage** — store to S3/R2 and serve through a CDN. This requires changing
   `src/app/api/admin/upload/route.ts` to upload the processed buffer and return the public URL.
   Keep the magic-byte and Sharp steps; only the storage call changes. Existing database paths
   (`/uploads/…`) must be mapped or migrated.

If you use object storage, update the image credit/placeholder policy documentation only if the
storage provider changes licensing; storage does not change copyright.

---

## 8. Email, newsletters and password resets

This deployment does not include an email provider. That is a deliberate scope boundary:

- Contact messages are stored and read in the admin. Replies use the editor's mail client.
- Newsletter subscriptions are collected with consent and exported as CSV.
- Password resets are performed by an administrator in **Users & roles**.

To add transactional email later, integrate a provider in server actions such as
`src/actions/public.ts` and `src/actions/admin-moderation.ts`, add environment variables for the
provider key, and keep the existing consent/rate-limiting behaviour. Do not send a newsletter
from the web process without an unsubscribe mechanism and a verified sender domain.

---

## 9. Security checklist for production

- [ ] HTTPS everywhere; `SITE_URL` starts with `https://`.
- [ ] `ADMIN_PASSWORD` is unique and not the seeded default.
- [ ] `.env` is readable only by the app user and never served.
- [ ] `TRUST_PROXY` matches the actual topology.
- [ ] Upload directory is inside `public/` and has a size quota at the proxy or volume.
- [ ] `client_max_body_size` is at least 12 MB if nginx is used.
- [ ] Database and uploads are backed up and restores have been tested.
- [ ] No debug endpoints, source maps or `.git` are exposed by the proxy.
- [ ] Dependency audit run (`npm audit`) and Next.js kept at or above the security-patched
      version used here (`15.5.29`).
- [ ] The site is monitored for disk space; PGlite and uploads both consume it.
- [ ] If multiple instances are added: managed PostgreSQL, shared/uploads storage, and Redis-based
      rate limiting.

---

## 10. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Sign-in returns to the login page | Cookie rejected because the site is plain HTTP while `SITE_URL` is HTTPS, or the proxy drops `Set-Cookie` | Serve over HTTPS, keep `SITE_URL` accurate, and check the proxy’s cookie forwarding. |
| `EADDRINUSE` on start | Another `next start` is still running | Stop the old process and restart. |
| Build tries to open PGlite | The lazy database proxy was bypassed by an eager import | Keep database imports server-side; do not instantiate PGlite at module scope. |
| 413 on upload | Proxy body limit | Raise `client_max_body_size` above the 10 MB upload limit. |
| Images upload but do not display | `UPLOAD_DIR` points somewhere the app cannot read, or the disk is full | Check the upload log line, confirm the file exists under `UPLOAD_DIR`, and check the `/uploads/...` route. |
| Scheduled article does not appear | Status is `DRAFT`, or the date is still in the future | Use `SCHEDULED` with a future date; public queries check the clock on each request. |
| Admin page redirects to login despite a cookie | Session expired or was deleted, or the cookie is `Secure` on an HTTP host | Sign in again over the correct origin. |

---

## 11. Rollback

1. Stop the app.
2. Restore the previous application release.
3. Restore the database and uploads backup that matches that release.
4. Start the app and run the smoke checks.

Never roll back only the code after a destructive migration. The database and code versions must
match. For forward-only changes, write a compensating migration instead of editing applied SQL.
