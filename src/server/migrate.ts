import { teams } from "@schema";
import { env } from "cloudflare:workers";

import { teamSeedRows } from "@/lib/team-seed";
import { db } from "@/server/db";

/**
 * Applies pending files in db/migrations on the first request each Worker isolate serves, then
 * adds any missing teams. It records migrations in the same `d1_migrations` table Cloudflare's
 * D1 tooling uses, so the database's existing history carries over and no deploy step is needed.
 */
const MIGRATIONS = Object.entries(
  import.meta.glob<string>("../../db/migrations/*.sql", {
    query: "?raw",
    import: "default",
    eager: true,
  }),
)
  .map(([path, sql]) => ({ name: path.slice(path.lastIndexOf("/") + 1), sql }))
  .sort((a, b) => a.name.localeCompare(b.name));

const CHUNK = 30;

let ready: Promise<void> | undefined;

export function ensureDatabase() {
  ready ??= prepare().catch((error: unknown) => {
    ready = undefined;
    throw error;
  });
  return ready;
}

async function prepare() {
  await applyMigrations();
  await seedMissingTeams();
}

async function applyMigrations() {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS d1_migrations(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
    )`,
  ).run();
  const { results } = await env.DB.prepare("SELECT name FROM d1_migrations").all<{
    name: string;
  }>();
  const applied = new Set(results.map((row) => row.name));

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.name)) continue;
    const statements = migration.sql
      .split("--> statement-breakpoint")
      .map((statement) => statement.trim())
      .filter(Boolean)
      .map((statement) => env.DB.prepare(statement));
    try {
      // A batch runs as one transaction, so a migration and its record land together.
      await env.DB.batch([
        ...statements,
        env.DB.prepare("INSERT INTO d1_migrations (name) VALUES (?)").bind(migration.name),
      ]);
    } catch (error) {
      // Another isolate may have applied the same file a moment earlier.
      const done = await env.DB.prepare("SELECT 1 FROM d1_migrations WHERE name = ?")
        .bind(migration.name)
        .first();
      if (!done) throw error;
    }
  }
}

async function seedMissingTeams() {
  const rows = teamSeedRows();
  const existing = await env.DB.prepare("SELECT count(*) AS count FROM teams").first<number>(
    "count",
  );
  if (existing !== null && existing >= rows.length) return;
  for (let index = 0; index < rows.length; index += CHUNK) {
    await db
      .insert(teams)
      .values(rows.slice(index, index + CHUNK))
      .onConflictDoNothing();
  }
}
