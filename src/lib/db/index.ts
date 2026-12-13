import path from "node:path";
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema";

type PgliteDatabase = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  __asadPglite?: PGlite;
  __asadDb?: PgliteDatabase;
};

function createDatabase(): PgliteDatabase {
  const dataDir = path.resolve(process.env.PGLITE_PATH ?? "./data/pglite");
  mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  return drizzle(client, { schema });
}

function getDatabase(): PgliteDatabase {
  if (globalForDb.__asadDb) return globalForDb.__asadDb;
  const instance = createDatabase();
  globalForDb.__asadDb = instance;
  return instance;
}

/**
 * PGlite is single-process storage. Opening it at module scope makes every
 * `next build` worker open the same data directory, which crashes the WASM
 * engine. A lazy proxy opens the database on the first actual query, and every
 * route that touches it is dynamic, so builds stay out of the way.
 */
export const db: PgliteDatabase = new Proxy({} as PgliteDatabase, {
  get(_target, property) {
    const instance = getDatabase();
    const value = Reflect.get(instance, property);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export { schema };
