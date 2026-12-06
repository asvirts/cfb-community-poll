import { Link } from "@tanstack/react-router";

import { BallotEditor } from "@/components/ballot-editor";
import { DIVISION_PROFILES, type Division } from "@/lib/division";
import type { Team } from "@/lib/poll";

export function DivisionBallot({
  division,
  teams,
  userId,
  hasExistingBallot,
  error,
}: {
  division: Division;
  teams: Team[];
  userId: string;
  hasExistingBallot: boolean;
  error: string | null;
}) {
  const profile = DIVISION_PROFILES[division];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-7 sm:px-6 sm:py-10">
      {/* Broadsheet ballot header */}
      <section className="broadsheet-rule flex flex-col gap-4 pb-1">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-medium tracking-widest text-muted uppercase">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-semibold text-ink">{profile.seasonLabel}</span>
            <span className="text-rule">/</span>
            <span>{profile.ballotBadge}</span>
          </div>
          <span className="rounded border border-rule bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-soft">
            {hasExistingBallot ? "BALLOT ON FILE" : "NEW BALLOT"}
          </span>
        </div>

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-2">
            <h1 className="font-serif text-4xl leading-[1.02] font-extrabold tracking-tight text-ink sm:text-5xl">
              {profile.ballotTitle}
            </h1>
            <p className="text-base leading-relaxed text-muted">{profile.ballotHero}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={profile.standingsHref}
              className="inline-flex items-center gap-2 rounded-md border border-rule bg-surface px-4 py-2 font-display text-sm font-bold tracking-wider text-ink uppercase shadow-xs transition hover:border-ink hover:bg-paper-alt"
            >
              <span aria-hidden="true">←</span> {profile.name} standings
            </Link>
          </div>
        </div>
      </section>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-crimson/35 bg-crimson-soft p-5 text-sm font-medium text-crimson"
        >
          Could not load your {profile.name} ballot. {error}
        </p>
      ) : (
        <BallotEditor
          key={`${division}-${userId}`}
          userId={userId}
          division={division}
          teams={teams}
          hasExistingBallot={hasExistingBallot}
        />
      )}
    </main>
  );
}
