import { createFileRoute } from "@tanstack/react-router";

import { redirectToAuthKit } from "@/lib/auth-redirect";

// Kept so older links to /login?next=… still land on the sign-in screen.
export const Route = createFileRoute("/login")({
  server: {
    handlers: {
      GET: ({ request }) => redirectToAuthKit(request, "sign-in"),
    },
  },
});
