import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";

import { SiteHeader } from "@/components/site-header";
import { fetchSessionUser } from "@/lib/poll.functions";
import type { SessionUser } from "@/lib/session-user";

import stylesheet from "@/styles/globals.css?url";

export const Route = createRootRouteWithContext<{ user: SessionUser | null }>()({
  beforeLoad: async () => ({ user: await fetchSessionUser() }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CFB Community Poll — FBS and FCS Ranked by Fans" },
      {
        name: "description",
        content:
          "Separate fan polls for every FBS and FCS college football program. One ballot per subdivision, Borda count scoring.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "CFB Community Poll" },
      { property: "og:title", content: "CFB Community Poll — FBS and FCS Ranked by Fans" },
      {
        property: "og:description",
        content:
          "Every FBS and FCS team, ranked by the fans. Cast your ballot and see where yours lands.",
      },
      { property: "og:image", content: "https://cfbcommunity.com/og.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://cfbcommunity.com/og.png" },
    ],
    links: [
      { rel: "icon", href: "/favicon.ico" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Source+Sans+3:wght@400;600;700&display=swap",
      },
      { rel: "stylesheet", href: stylesheet },
    ],
  }),
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <SiteHeader />
        <div className="flex-1">
          <Outlet />
        </div>
        <SiteFooter />
        <Scripts />
      </body>
    </html>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-field-elevated/90">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-bold tracking-wider text-gold uppercase">
              CFB Community Poll
            </span>
            <span className="rounded border border-line px-1.5 py-0.5 font-mono text-xs text-muted">
              FBS + FCS
            </span>
          </div>
          <p className="max-w-xl text-xs leading-relaxed text-muted">
            Each signed-in fan submits one full ballot per subdivision. On an FBS ballot, #1 earns
            138 points and last earns 1. On an FCS ballot, #1 earns 128. Ties break by first-place
            votes, then alphabetical order.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
          <Link to="/" className="transition-colors hover:text-gold">
            FBS Standings
          </Link>
          <span className="text-line-bright">•</span>
          <Link to="/fcs" className="transition-colors hover:text-gold">
            FCS Standings
          </Link>
          <span className="text-line-bright">•</span>
          <Link to="/ballot" className="transition-colors hover:text-gold">
            My Ballot
          </Link>
          <span className="text-line-bright">•</span>
          <span className="font-mono text-xs text-muted">
            Compared with: Oct. 18 AP (FBS) • Oct. 19 Stats Perform (FCS)
          </span>
        </div>
      </div>
    </footer>
  );
}

function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-4 py-16 text-center">
      <h1 className="font-display text-4xl font-bold tracking-wide text-cream uppercase">
        Out of Bounds
      </h1>
      <p className="text-muted">That page is not on the field.</p>
      <Link to="/" className="text-gold hover:text-gold-bright">
        Back to the poll
      </Link>
    </main>
  );
}
