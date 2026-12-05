import { defineConfig } from "drizzle-kit";

// `npm run db:generate` writes a new SQL file to db/migrations after a schema change.
// The Worker applies pending files itself on its first request (see src/server/migrate.ts).
export default defineConfig({
  dialect: "sqlite",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  migrations: { prefix: "timestamp" },
});
