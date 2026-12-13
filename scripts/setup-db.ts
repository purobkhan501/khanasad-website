import path from "node:path";
import { mkdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/lib/db/schema";
import { seed } from "./seed";

type SetupDb = ReturnType<typeof drizzle<typeof schema>>;

const EXAMPLE_ADMIN_EMAIL = "editor@asad.local";
const EXAMPLE_ADMIN_PASSWORD = "AsadArchive!2026";
const MIN_PRODUCTION_PASSWORD_LENGTH = 12;

/**
 * Minimal .env loader. `process.loadEnvFile` only exists on Node 20.12+/21.7+; on
 * older Node 20 releases calling it throws, the error was swallowed, and the seed
 * silently fell back to the public example password. Variables that are already
 * set in the environment always win.
 */
function loadEnvFile(file: string): void {
  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch {
    return; // .env is optional; environment variables may be supplied by the host.
  }

  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;

    const key = match[1];
    let value = match[2].trim();
    const quote = value[0];
    if (value.length >= 2 && (quote === '"' || quote === "'") && value.endsWith(quote)) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "");
    }

    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env"));

function isProductionLike(): boolean {
  return process.env.NODE_ENV === "production" || (process.env.SITE_URL ?? "").startsWith("https://");
}

/**
 * The seed creates the first administrator from ADMIN_EMAIL / ADMIN_PASSWORD and
 * falls back to the example values from the (public) README. That is fine on a
 * laptop, but never on a real site, so refuse to create it there.
 */
async function assertSafeAdminCredentials(db: SetupDb): Promise<void> {
  const [row] = await db.select({ value: count(schema.users.id) }).from(schema.users);
  if (Number(row?.value ?? 0) > 0) return; // an administrator already exists
  if (!isProductionLike()) return;

  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  const problems: string[] = [];

  if (!email || email === EXAMPLE_ADMIN_EMAIL) problems.push("ADMIN_EMAIL is missing or still the example address");
  if (password.length < MIN_PRODUCTION_PASSWORD_LENGTH || password === EXAMPLE_ADMIN_PASSWORD) {
    problems.push(`ADMIN_PASSWORD is missing, shorter than ${MIN_PRODUCTION_PASSWORD_LENGTH} characters or still the example value`);
  }

  if (problems.length) {
    throw new Error(
      `Refusing to create the first administrator with unsafe credentials (${problems.join("; ")}). ` +
        "Set real values in the environment or .env before building a production site.",
    );
  }
}

async function main() {
  const dataDir = path.resolve(process.env.PGLITE_PATH ?? "./data/pglite");
  mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzle(client, { schema });

  console.log(`→ Migrating embedded database at ${dataDir}`);
  await migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });

  await assertSafeAdminCredentials(db);

  console.log("→ Seeding initial archive content");
  await seed(db);

  await client.close();
  console.log("✓ Database ready");
}

main().catch((error) => {
  console.error("✗ Database setup failed", error);
  process.exit(1);
});
