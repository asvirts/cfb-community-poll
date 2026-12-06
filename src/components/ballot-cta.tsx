import { Link, useRouteContext } from "@tanstack/react-router";

import { DIVISION_PROFILES, type Division } from "@/lib/division";

const primaryButton =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-stadium px-5 py-2.5 font-display text-base font-extrabold tracking-wider text-cream uppercase shadow-sm transition hover:bg-ink-soft hover:text-gold";

const goldButton =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-gold px-5 py-2.5 font-display text-base font-extrabold tracking-wider text-stadium uppercase shadow-sm transition hover:bg-gold-bright";

/** The ballot call to action, worded for a signed-out visitor, a first-time voter, or a returning one. */
export function BallotCta({
  division,
  hasBallot,
  variant = "primary",
  className,
}: {
  division: Division;
  hasBallot: boolean;
  variant?: "primary" | "gold";
  className?: string;
}) {
  const profile = DIVISION_PROFILES[division];
  const user = useRouteContext({ from: "__root__", select: (context) => context.user });
  const resolvedClass = className ?? (variant === "gold" ? goldButton : primaryButton);

  if (!user) {
    return (
      <a
        href={`/api/auth/sign-in?returnPathname=${encodeURIComponent(profile.ballotHref)}`}
        className={resolvedClass}
      >
        Sign in to vote <span aria-hidden="true">→</span>
      </a>
    );
  }

  return (
    <Link to={profile.ballotHref} className={resolvedClass}>
      {hasBallot ? `Edit my ${profile.name} ballot` : `Cast your ${profile.name} ballot`}{" "}
      <span aria-hidden="true">→</span>
    </Link>
  );
}
