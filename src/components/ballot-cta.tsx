import { Link, useRouteContext } from "@tanstack/react-router";

import { DIVISION_PROFILES, type Division } from "@/lib/division";

const primaryButton =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-5 py-2.5 font-display text-base font-bold tracking-wider text-field uppercase shadow-md transition hover:bg-gold-bright";

/** The ballot call to action, worded for a signed-out visitor, a first-time voter, or a returning one. */
export function BallotCta({
  division,
  hasBallot,
  className = primaryButton,
}: {
  division: Division;
  hasBallot: boolean;
  className?: string;
}) {
  const profile = DIVISION_PROFILES[division];
  const user = useRouteContext({ from: "__root__", select: (context) => context.user });

  if (!user) {
    return (
      <a
        href={`/api/auth/sign-in?returnPathname=${encodeURIComponent(profile.ballotHref)}`}
        className={className}
      >
        Sign in to vote →
      </a>
    );
  }

  return (
    <Link to={profile.ballotHref} className={className}>
      {hasBallot ? `Edit my ${profile.name} ballot →` : `Cast your ${profile.name} ballot →`}
    </Link>
  );
}
