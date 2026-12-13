import path from "node:path";
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/lib/db/schema";
import { seed } from "./seed";

try {
  process.loadEnvFile(path.resolve(process.cwd(), ".env"));
} catch {
  // .env is optional; environment variables may be supplied by the host.
}

async function main() {
  const dataDir = path.resolve(process.env.PGLITE_PATH ?? "./data/pglite");
  mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzle(client, { schema });

  console.log(`→ Migrating embedded database at ${dataDir}`);
  await migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });

  console.log("→ Seeding initial archive content");
  await seed(db);

  await client.close();
  console.log("✓ Database ready");
}

main().catch((error) => {
  console.error("✗ Database setup failed", error);
  process.exit(1);
});
