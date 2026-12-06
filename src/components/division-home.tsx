import { useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { BallotCta } from "@/components/ballot-cta";
import { PollBoard } from "@/components/poll-board";
import { DIVISION_PROFILES, type Division } from "@/lib/division";
import type { Standing } from "@/lib/poll";
import type { StandingsSearch } from "@/lib/standings-search";

export function DivisionHome({
  division,
  standings,
  hasBallot,
  error,
  search,
}: {
  division: Division;
  standings: Standing[];
  hasBallot: boolean;
  error: string | null;
  search: StandingsSearch;
}) {
  const profile = DIVISION_PROFILES[division];
  const navigate = useNavigate();
  const ballotCount = standings[0]?.ballot_count ?? 0;

  function dismissNotice() {
    void navigate({ to: profile.standingsHref, search: {}, replace: true, resetScroll: false });
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-7 px-4 py-7 sm:px-6 sm:py-10">
      {search.saved ? (
        <Notice tone="success" onDismiss={dismissNotice}>
          Your {profile.name} ballot is saved and counted in the standings below.
        </Notice>
      ) : null}
      {search.auth === "failed" ? (
        <Notice tone="error" onDismiss={dismissNotice}>
          Sign-in didn&apos;t finish.{" "}
          <a
            href={`/api/auth/sign-in?returnPathname=${encodeURIComponent(profile.standingsHref)}`}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </a>
          .
        </Notice>
      ) : null}

      {/* Broadsheet masthead */}
      <section className="broadsheet-rule flex flex-col gap-5 pb-1">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-medium tracking-widest text-muted uppercase">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-semibold text-ink">{profile.seasonLabel}</span>
            <span className="text-rule">/</span>
            <span>{profile.programsLabel}</span>
            <span className="hidden text-rule sm:inline">/</span>
            <span className="hidden sm:inline">Borda Count</span>
          </div>
          {ballotCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded border border-turf/30 bg-turf-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-turf">
              <span className="h-1.5 w-1.5 rounded-full bg-turf" aria-hidden="true" />
              LIVE · {ballotCount.toLocaleString()} {ballotCount === 1 ? "BALLOT" : "BALLOTS"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded border border-brass/30 bg-brass-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-brass">
              PRE-POLL SEED ORDER
            </span>
          )}
        </div>

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="flex max-w-2xl flex-col gap-2.5">
            <h1 className="font-serif text-4xl leading-[1.02] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
              {profile.title}
            </h1>
            <p className="text-base leading-relaxed text-muted sm:text-[17px]">{profile.hero}</p>
          </div>

          <div className="flex flex-col items-start gap-1.5 md:items-end">
            <BallotCta division={division} hasBallot={hasBallot} />
            <span className="font-mono text-[11px] text-muted">
              {hasBallot
                ? `Your ${profile.name} ballot is counted in this poll`
                : `One full ${profile.name} ballot per signed-in fan`}
            </span>
          </div>
        </div>
      </section>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-crimson/35 bg-crimson-soft p-5 text-sm font-medium text-crimson"
        >
          Could not load the {profile.name} poll. {error}
        </div>
      ) : standings.length === 0 ? (
        <p className="text-muted">No {profile.name} teams are in the poll yet.</p>
      ) : (
        <PollBoard standings={standings} division={division} hasBallot={hasBallot} />
      )}
    </main>
  );
}

function Notice({
  tone,
  onDismiss,
  children,
}: {
  tone: "success" | "error";
  onDismiss: () => void;
  children: ReactNode;
}) {
  const colors =
    tone === "success"
      ? "border-turf/35 bg-turf-soft text-turf"
      : "border-crimson/35 bg-crimson-soft text-crimson";
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium ${colors}`}
    >
      <p>{children}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="rounded px-2 py-0.5 text-lg leading-none opacity-75 transition hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}
