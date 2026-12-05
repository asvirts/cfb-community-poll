import { createFileRoute } from "@tanstack/react-router";

import { redirectToAuthKit } from "@/lib/auth-redirect";

export const Route = createFileRoute("/sign-up")({
  server: {
    handlers: {
      GET: ({ request }) => redirectToAuthKit(request, "sign-up"),
    },
  },
});
