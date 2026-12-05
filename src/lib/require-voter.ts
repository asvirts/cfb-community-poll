import { redirect } from "@tanstack/react-router";

import type { SessionUser } from "@/lib/session-user";

/** Sends a signed-out visitor to AuthKit, then back to the ballot they asked for. */
export function requireVoter({
  context,
  location,
}: {
  context: { user: SessionUser | null };
  location: { pathname: string };
}) {
  if (!context.user) {
    throw redirect({
      href: `/api/auth/sign-in?returnPathname=${encodeURIComponent(location.pathname)}`,
      reloadDocument: true,
    });
  }
}
