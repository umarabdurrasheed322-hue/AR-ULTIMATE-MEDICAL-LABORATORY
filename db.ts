/**
 * Database access. Real PostgreSQL either way:
 *  - DATABASE_URL set  -> node-postgres (Supabase, Neon, Vercel Postgres, any Postgres)
 *  - otherwise         -> PGlite (embedded Postgres) persisted in ./data/pglite  (zero-setup local use)
 */
import fs from "node:fs";
import path from "node:path";
import { SCHEMA, seedIfEmpty } from "./seed";

export type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Q = (sql: string, params?: unknown[]) => Promise<Row[]>;
type Driver = { q: Q; tx: <T>(fn: (q: Q) => Promise<T>) => Promise<T>; exec: (sql: string) => Promise<void> };
const g = globalThis as unknown as { __arDb?: Promise<Driver> };

async function open(): Promise<Driver> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 5, ssl: process.env.DATABASE_SSL === "disable" ? undefined : { rejectUnauthorized: false } });
    const q: Q = async (sql, p) => (await pool.query(sql, p as any[])).rows; // eslint-disable-line @typescript-eslint/no-explicit-any
    return {
      q, exec: async (sql) => { await pool.query(sql); },
      tx: async (fn) => { const c = await pool.connect(); try { await c.query("begin"); const r = await fn(async (s, p) => (await c.query(s, p as any[])).rows); await c.query("commit"); return r; } catch (e) { await c.query("rollback"); throw e; } finally { c.release(); } }, // eslint-disable-line @typescript-eslint/no-explicit-any
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = path.resolve(process.env.PGLITE_DIR ?? "./data/pglite");
  fs.mkdirSync(dir, { recursive: true });
  const pg = new PGlite(dir); await pg.waitReady;
  return {
    q: async (sql, p) => (await pg.query(sql, p as any[])).rows as Row[], // eslint-disable-line @typescript-eslint/no-explicit-any
    exec: async (sql) => { await pg.exec(sql); },
    tx: (fn) => pg.transaction((t) => fn(async (s, p) => (await t.query(s, p as any[])).rows as Row[])), // eslint-disable-line @typescript-eslint/no-explicit-any
  };
}
export function db(): Promise<Driver> {
  if (!g.__arDb) g.__arDb = open().then(async (d) => { await d.exec(SCHEMA); await seedIfEmpty(d); return d; });
  return g.__arDb;
}
export async function q(sql: string, params?: unknown[]): Promise<Row[]> { return (await db()).q(sql, params); }
export async function tx<T>(fn: (q: Q) => Promise<T>): Promise<T> { return (await db()).tx(fn); }
