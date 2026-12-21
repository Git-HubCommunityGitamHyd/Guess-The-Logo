import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Paste your Neon pooled connection string here.");
}

const globalForDb = globalThis as typeof globalThis & {
  __guessTheLogoPool?: Pool;
};

const requiresSsl = /(?:^|\.)neon\.tech(?:\/|$)/i.test(databaseUrl) || databaseUrl.includes("sslmode=require") || process.env.DB_SSL === "true";

export const pool =
  globalForDb.__guessTheLogoPool ??
  new Pool({
    connectionString: databaseUrl,
    ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 8_000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__guessTheLogoPool = pool;
}

export const db = drizzle(pool, { schema });
