import { createFileRoute } from "@tanstack/react-router";

import { redirectToAuthKit } from "@/lib/auth-redirect";

// WorkOS's "Initiate login URI": AuthKit sends visitors here when sign-in starts outside the app.
export const Route = createFileRoute("/api/auth/sign-in")({
  server: {
    handlers: {
      GET: ({ request }) => redirectToAuthKit(request, "sign-in"),
    },
  },
});
