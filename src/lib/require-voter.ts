import { redirect } from "@tanstack/react-router";

import type { SessionUser } from "@/server/auth";

/** Sends a signed-out visitor to the login page, then back to the ballot they asked for. */
export function requireVoter({
  context,
  location,
}: {
  context: { user: SessionUser | null };
  location: { pathname: string };
}) {
  if (!context.user) {
    throw redirect({ to: "/login", search: { next: location.pathname } });
  }
}
