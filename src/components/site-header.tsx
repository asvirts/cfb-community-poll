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
  const userInitial = user?.name.trim().charAt(0).toUpperCase() || "V";

  return (
    <header
      ref={headerRef}
      className="z-30 border-b-2 border-gold bg-stadium text-cream shadow-md sm:sticky sm:top-0"
    >
      {/* Top press-box wire strip */}
      <div className="hidden border-b border-stadium-line bg-stadium-elevated/90 px-4 py-1 sm:block sm:px-6">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-wider text-cream/65 uppercase">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-cream">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]"
                aria-hidden="true"
              />
              {profile.seasonLabel}
            </span>
            <span className="text-stadium-line">|</span>
            <span>{profile.programsLabel}</span>
            <span className="hidden text-stadium-line md:inline">|</span>
            <span className="hidden md:inline">{profile.scoringLabel}</span>
          </div>
          <div className="text-gold/90">Benchmark: {profile.pollTitle}</div>
        </div>
      </div>

      {/* Main masthead bar */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-2.5 sm:px-6 sm:py-3">
        <Link
          to={profile.standingsHref}
          activeOptions={{ exact: true }}
          className="group flex items-center gap-3 rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-gold"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-gold/50 bg-stadium-elevated shadow-inner transition-transform group-hover:scale-[1.03] sm:h-10 sm:w-10">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-gold"
            >
              <path
                d="M12 2.5L4.5 5.5V11.8C4.5 16.4 7.7 20.1 12 21.5C16.3 20.1 19.5 16.4 19.5 11.8V5.5L12 2.5Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M9.2 14.8L14.8 9.2M10.2 11.2L12.8 13.8M11.6 9.8L14.2 12.4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-xl leading-none font-extrabold tracking-wider text-cream uppercase transition-colors group-hover:text-gold sm:text-2xl">
              CFB Community Poll
            </span>
            <span className="mt-0.5 hidden font-mono text-[10px] tracking-[0.18em] text-cream/55 uppercase sm:inline">
              Fan-Ranked National Standings
            </span>
          </div>
        </Link>

        {/* Auth controls */}
        <div className="flex items-center gap-2.5 sm:order-last">
          {user ? (
            <>
              <div className="hidden items-center gap-2 md:flex">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-gold/40 bg-gold/15 font-display text-xs font-bold text-gold"
                >
                  {userInitial}
                </span>
                <span className="max-w-36 truncate text-xs font-medium text-cream/90">
                  {user.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  void signOutOfWorkOS({ data: { returnTo: "/" } });
                }}
                className="rounded-md border border-stadium-line bg-stadium-elevated px-3 py-1.5 font-display text-xs font-bold tracking-wider text-cream/90 uppercase transition hover:border-gold hover:text-gold"
              >
                Sign out
              </button>
            </>
          ) : (
            <a
              href={`/api/auth/sign-in?returnPathname=${encodeURIComponent(pathname)}`}
              className="rounded-md bg-gold px-4 py-1.5 font-display text-sm font-extrabold tracking-wider text-stadium uppercase transition hover:bg-gold-bright"
            >
              Sign in
            </a>
          )}
        </div>

        {/* Navigation: division toggle + page tabs */}
        <nav
          aria-label="Poll navigation"
          className="flex w-full items-center justify-between gap-4 border-t border-stadium-line/80 pt-2 sm:w-auto sm:justify-end sm:gap-6 sm:border-t-0 sm:pt-0"
        >
          <fieldset
            aria-label="Subdivision"
            className="flex items-center rounded-md border border-stadium-line bg-stadium-elevated p-0.5"
          >
            <Link
              to={isBallot ? "/ballot" : "/"}
              activeOptions={{ exact: true }}
              className={`rounded px-3 py-1 font-display text-sm font-extrabold tracking-wider uppercase transition ${
                isFcs ? "text-cream/70 hover:text-cream" : "bg-gold text-stadium shadow-xs"
              }`}
            >
              FBS
            </Link>
            <Link
              to={isBallot ? "/ballot/fcs" : "/fcs"}
              activeOptions={{ exact: true }}
              className={`rounded px-3 py-1 font-display text-sm font-extrabold tracking-wider uppercase transition ${
                isFcs ? "bg-gold text-stadium shadow-xs" : "text-cream/70 hover:text-cream"
              }`}
            >
              FCS
            </Link>
          </fieldset>

          <div className="flex items-center gap-5">
            <Link
              to={profile.standingsHref}
              activeOptions={{ exact: true }}
              className={`border-b-2 py-1 font-display text-sm font-bold tracking-wider uppercase transition ${
                isPoll
                  ? "border-gold text-gold"
                  : "border-transparent text-cream/75 hover:text-cream"
              }`}
            >
              Standings
            </Link>
            <Link
              to={profile.ballotHref}
              activeOptions={{ exact: true }}
              className={`border-b-2 py-1 font-display text-sm font-bold tracking-wider uppercase transition ${
                isBallot
                  ? "border-gold text-gold"
                  : "border-transparent text-cream/75 hover:text-cream"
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
