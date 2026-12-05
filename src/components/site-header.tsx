import { Link, useLocation, useRouteContext } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { signOut } from "@workos/authkit-tanstack-react-start";
import { useEffect, useRef } from "react";

import { DIVISION_PROFILES } from "@/lib/division";

export function SiteHeader() {
  const signOutOfWorkOS = useServerFn(signOut);
  const pathname = useLocation({ select: (location) => location.pathname });
  const user = useRouteContext({ from: "__root__", select: (context) => context.user });
  const isFcs = pathname === "/fcs" || pathname.startsWith("/ballot/fcs");
  const profile = DIVISION_PROFILES[isFcs ? "FCS" : "FBS"];
  const isPoll = pathname === profile.standingsHref;
  const isBallot = pathname.replace(/\/$/, "") === profile.ballotHref;
  const headerRef = useHeaderHeightVariable();

  return (
    <header
      ref={headerRef}
      className="z-30 border-b border-line bg-field/90 backdrop-blur-md sm:sticky sm:top-0"
    >
      {/* Top press-box ticker bar */}
      <div className="hidden border-b border-line/60 bg-field-elevated/90 px-4 py-1 sm:block">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 text-xs tracking-wider text-muted uppercase">
          <div className="flex items-center gap-2 font-mono">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span className="font-semibold text-cream">{profile.seasonLabel}</span>
            <span className="text-line-bright">•</span>
            <span>{profile.programsLabel}</span>
            <span className="hidden text-line-bright md:inline">•</span>
            <span className="hidden md:inline">{profile.scoringLabel}</span>
          </div>
          <div className="font-mono text-gold/90">Compared with: {profile.pollTitle}</div>
        </div>
      </div>

      {/* Main header */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 sm:py-3">
        <Link
          to={profile.standingsHref}
          activeOptions={{ exact: true }}
          className="group flex items-center gap-3 rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-gold"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold/40 bg-gradient-to-br from-gold/25 via-card to-field shadow-inner transition-transform group-hover:scale-105 sm:h-10 sm:w-10">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-gold"
            >
              <path
                d="M19.4 4.6C15.9 1.1 8.8 2.4 5.6 5.6C2.4 8.8 1.1 15.9 4.6 19.4C8.1 22.9 15.2 21.6 18.4 18.4C21.6 15.2 22.9 8.1 19.4 4.6Z"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <path
                d="M8.5 15.5L15.5 8.5M9.5 11.5L12.5 14.5M11.5 9.5L14.5 12.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-xl leading-none font-bold tracking-wide text-cream uppercase transition-colors group-hover:text-gold sm:text-2xl">
              CFB Community Poll
            </span>
            <span className="hidden text-xs font-medium tracking-widest text-muted uppercase sm:inline">
              FBS and FCS, ranked by the fans
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:order-last">
          {user ? (
            <>
              <span className="hidden max-w-40 truncate font-display text-sm font-semibold tracking-wide text-cream uppercase md:inline">
                {user.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  void signOutOfWorkOS({ data: { returnTo: "/" } });
                }}
                className="rounded-full border border-line-bright bg-card/70 px-3.5 py-1.5 font-display text-sm font-semibold tracking-wider text-cream uppercase transition hover:border-gold hover:text-gold"
              >
                Sign out
              </button>
            </>
          ) : (
            <a
              href={`/api/auth/sign-in?returnPathname=${encodeURIComponent(pathname)}`}
              className="rounded-full bg-gold px-4 py-1.5 font-display text-sm font-bold tracking-wider text-field uppercase shadow-sm transition hover:bg-gold-bright"
            >
              Sign in
            </a>
          )}
        </div>

        <nav
          aria-label="Poll navigation"
          className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end sm:gap-5"
        >
          {/* Subdivision switch: a two-way toggle, so it keeps the pill style. */}
          <fieldset
            aria-label="Subdivision"
            className="flex items-center rounded-full border border-line bg-card/80 p-1"
          >
            <Link
              to={isBallot ? "/ballot" : "/"}
              activeOptions={{ exact: true }}
              className={`rounded-full px-3 py-1 font-display text-sm font-semibold tracking-wider uppercase transition-all ${
                isFcs ? "text-cream/85 hover:text-cream" : "bg-gold text-field shadow-sm"
              }`}
            >
              FBS
            </Link>
            <Link
              to={isBallot ? "/ballot/fcs" : "/fcs"}
              activeOptions={{ exact: true }}
              className={`rounded-full px-3 py-1 font-display text-sm font-semibold tracking-wider uppercase transition-all ${
                isFcs ? "bg-gold text-field shadow-sm" : "text-cream/85 hover:text-cream"
              }`}
            >
              FCS
            </Link>
          </fieldset>

          {/* Page links: underlined tabs, so they don't read as a second toggle. */}
          <div className="flex items-center gap-4">
            <Link
              to={profile.standingsHref}
              activeOptions={{ exact: true }}
              className={`border-b-2 py-1 font-display text-sm font-semibold tracking-wider uppercase transition ${
                isPoll
                  ? "border-gold text-gold"
                  : "border-transparent text-cream/85 hover:text-cream"
              }`}
            >
              Standings
            </Link>
            <Link
              to={profile.ballotHref}
              activeOptions={{ exact: true }}
              className={`border-b-2 py-1 font-display text-sm font-semibold tracking-wider uppercase transition ${
                isBallot
                  ? "border-gold text-gold"
                  : "border-transparent text-cream/85 hover:text-cream"
              }`}
            >
              My Ballot
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

/** Publishes the header's height as --site-header-h, so sticky bars below it can sit flush. */
function useHeaderHeightVariable() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty("--site-header-h", `${header.offsetHeight}px`);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  return ref;
}
