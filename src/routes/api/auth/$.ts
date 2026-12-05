import { createFileRoute } from "@tanstack/react-router";

import { createAuth } from "@/server/auth";
import { ensureDatabase } from "@/server/migrate";

async function handle({ request }: { request: Request }) {
  await ensureDatabase();
  return createAuth(request).handler(request);
}

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: handle,
      POST: handle,
    },
  },
});
