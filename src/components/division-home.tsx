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

  function dismissNotice() {
    void navigate({ to: profile.standingsHref, search: {}, replace: true, resetScroll: false });
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:py-8">
      {search.saved ? (
        <Notice tone="success" onDismiss={dismissNotice}>
          Your {profile.name} ballot is saved and counted in the standings below.
        </Notice>
      ) : null}
      {search.auth === "failed" ? (
        <Notice tone="error" onDismiss={dismissNotice}>
          Sign-in didn't finish.{" "}
          <a
            href={`/api/auth/sign-in?returnPathname=${encodeURIComponent(profile.standingsHref)}`}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </a>
          .
        </Notice>
      ) : null}

      <section className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-card via-field-elevated to-field p-5 shadow-2xl sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
        />
        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-4xl leading-none font-bold tracking-tight text-cream uppercase sm:text-5xl">
              {profile.title}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted">{profile.hero}</p>
          </div>

          <BallotCta division={division} hasBallot={hasBallot} />
        </div>
      </section>

      {error ? (
        <div role="alert" className="rounded-2xl border border-gold/40 bg-card p-6 text-gold">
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
      ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
      : "border-amber-400/40 bg-amber-500/10 text-amber-200";
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${colors}`}
    >
      <p>{children}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="rounded-lg px-2 py-1 text-base leading-none opacity-80 transition hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}
