import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";

import { SiteHeader } from "@/components/site-header";
import { ADSENSE_CLIENT } from "@/lib/adsense";
import { fetchSessionUser } from "@/lib/poll.functions";
import type { SessionUser } from "@/lib/session-user";

import stylesheet from "@/styles/globals.css?url";

export const Route = createRootRouteWithContext<{ user: SessionUser | null }>()({
  beforeLoad: async () => ({ user: await fetchSessionUser() }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-adsense-account", content: ADSENSE_CLIENT },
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
        href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=IBM+Plex+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap",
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
    <footer className="mt-20 border-t-2 border-gold bg-stadium text-cream">
      <div className="yard-hash-gold h-1.5 w-full opacity-50" aria-hidden="true" />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex max-w-xl flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-xl font-extrabold tracking-wider text-cream uppercase">
              CFB Community Poll
            </span>
            <span className="rounded border border-gold/40 bg-gold/10 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-gold uppercase">
              FBS · FCS
            </span>
          </div>
          <p className="text-sm leading-relaxed text-cream/70">
            Every signed-in fan submits one complete ballot per subdivision. On an FBS ballot, #1
            earns 138 points and last earns 1. On an FCS ballot, #1 earns 128. Ties break by
            first-place votes, then alphabetical order.
          </p>
          <p className="font-mono text-xs text-cream/50">
            Benchmarks: Nov. 29 AP Poll (FBS) · Nov. 23 Stats Perform Poll (FCS)
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-x-10 gap-y-2.5 font-display text-sm font-bold tracking-wider uppercase sm:flex sm:flex-wrap sm:items-center sm:gap-6"
        >
          <Link to="/" className="text-cream/80 transition-colors hover:text-gold">
            FBS Standings
          </Link>
          <Link to="/fcs" className="text-cream/80 transition-colors hover:text-gold">
            FCS Standings
          </Link>
          <Link to="/ballot" className="text-cream/80 transition-colors hover:text-gold">
            FBS Ballot
          </Link>
          <Link to="/ballot/fcs" className="text-cream/80 transition-colors hover:text-gold">
            FCS Ballot
          </Link>
          <Link to="/privacy" className="text-cream/80 transition-colors hover:text-gold">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}

function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 px-4 py-20 text-center">
      <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-brass uppercase">
        <span className="h-2 w-2 rounded-full bg-crimson" aria-hidden="true" />
        Flag on the play · 404
      </div>
      <h1 className="font-serif text-5xl font-bold tracking-tight text-ink sm:text-6xl">
        Out of Bounds
      </h1>
      <p className="max-w-md text-base leading-relaxed text-muted">
        We couldn&apos;t find that page. Head back to the poll standings.
      </p>
      <Link
        to="/"
        className="mt-2 inline-flex items-center gap-2 rounded-md bg-stadium px-5 py-2.5 font-display text-sm font-bold tracking-wider text-cream uppercase transition hover:bg-ink-soft"
      >
        ← Return to the poll
      </Link>
    </main>
  );
}
