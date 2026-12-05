import type { ReactNode } from "react";

import { AP_TOP_25 } from "@/lib/poll";
import { getConferenceMeta, getTeamStyle } from "@/lib/team-meta";

export function TeamCrest({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const style = getTeamStyle(name);
  const dimensions =
    size === "sm"
      ? "h-8 w-10 text-[10px]"
      : size === "lg"
        ? "h-12 w-14 text-xs"
        : "h-9 w-11 text-[11px]";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/15 font-display font-bold tracking-wider uppercase shadow-inner select-none ${dimensions}`}
      style={{
        backgroundColor: style.primary,
        color: "#ffffff",
      }}
      aria-hidden="true"
    >
      {/* Helmet center stripe */}
      <span
        className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
        style={{ backgroundColor: style.secondary }}
      />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/18 via-transparent to-black/35" />
      <span className="relative z-10 pl-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
        {style.abbrev}
      </span>
    </div>
  );
}

export function ConferenceBadge({ conference }: { conference: string }) {
  const meta = getConferenceMeta(conference);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-display text-xs font-semibold tracking-wider uppercase"
      style={{
        backgroundColor: meta.bg,
        borderColor: meta.border,
        color: meta.accent,
        borderWidth: "1px",
        borderStyle: "solid",
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.accent }} />
      {conference}
    </span>
  );
}

export function ApComparisonBadge({
  teamName,
  communityRank,
  hasBallots = true,
  pollShort = "AP",
  pollTitle = "Nov. 29 AP Poll",
  seed = AP_TOP_25,
}: {
  teamName: string;
  communityRank: number;
  hasBallots?: boolean;
  pollShort?: string;
  pollTitle?: string;
  seed?: readonly string[];
}) {
  const seedIndex = seed.indexOf(teamName);
  const seedRank = seedIndex >= 0 ? seedIndex + 1 : null;
  const base = "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-xs";

  if (!hasBallots) {
    if (seedRank !== null) {
      return (
        <Badge
          className={`${base} border-gold/35 bg-gold/10 font-medium text-gold`}
          description={`#${seedRank} in the ${pollTitle}`}
        >
          {pollShort} #{seedRank}
        </Badge>
      );
    }
    return (
      <Badge
        className={`${base} border-line/70 bg-field/60 text-muted`}
        description={`Unranked in the ${pollTitle}`}
      >
        NR
      </Badge>
    );
  }

  if (seedRank === null) {
    if (communityRank <= 25) {
      return (
        <Badge
          className={`${base} border-emerald-400/35 bg-emerald-500/12 font-medium text-emerald-300`}
          description={`Fans rank them in the Top 25; unranked in the ${pollTitle}`}
        >
          ★ {pollShort} NR
        </Badge>
      );
    }
    return (
      <Badge
        className={`${base} border-line/60 bg-field/40 text-muted`}
        description={`Unranked in the ${pollTitle}`}
      >
        {pollShort} NR
      </Badge>
    );
  }

  const delta = seedRank - communityRank;
  if (delta === 0) {
    return (
      <Badge
        className={`${base} border-line bg-field/70 text-muted`}
        description={`Same spot as the ${pollTitle}, #${seedRank}`}
      >
        = {pollShort} #{seedRank}
      </Badge>
    );
  }

  if (delta > 0) {
    return (
      <Badge
        className={`${base} border-emerald-400/35 bg-emerald-500/12 font-medium text-emerald-300`}
        description={`${delta} ${delta === 1 ? "spot" : "spots"} higher than the ${pollTitle}, #${seedRank}`}
      >
        ▲{delta}{" "}
        <span className="text-emerald-200/80">
          {pollShort} #{seedRank}
        </span>
      </Badge>
    );
  }

  return (
    <Badge
      className={`${base} border-amber-400/35 bg-amber-500/12 font-medium text-amber-300`}
      description={`${-delta} ${delta === -1 ? "spot" : "spots"} lower than the ${pollTitle}, #${seedRank}`}
    >
      ▼{-delta}{" "}
      <span className="text-amber-200/80">
        {pollShort} #{seedRank}
      </span>
    </Badge>
  );
}

/** Short visible text, with the full meaning as a tooltip and for screen readers. */
function Badge({
  className,
  description,
  children,
}: {
  className: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <span title={description} className={className}>
      <span aria-hidden="true">{children}</span>
      <span className="sr-only">{description}</span>
    </span>
  );
}

export function RankTierPill({
  rank,
  byeRank = 4,
  playoffRank = 12,
  byeLabel = "CFP Bye",
  fieldLabel = "CFP Top 12",
}: {
  rank: number;
  byeRank?: number;
  playoffRank?: number;
  byeLabel?: string;
  fieldLabel?: string;
}) {
  if (rank <= byeRank) {
    return (
      <span className="inline-flex items-center rounded bg-gold/20 px-1.5 py-0.5 font-display text-[11px] font-bold tracking-widest text-gold uppercase ring-1 ring-gold/40">
        {byeLabel}
      </span>
    );
  }
  if (rank <= playoffRank) {
    return (
      <span className="inline-flex items-center rounded bg-emerald-500/15 px-1.5 py-0.5 font-display text-[11px] font-bold tracking-widest text-emerald-300 uppercase ring-1 ring-emerald-400/35">
        {fieldLabel}
      </span>
    );
  }
  if (rank <= 25) {
    return (
      <span className="inline-flex items-center rounded bg-sky-500/15 px-1.5 py-0.5 font-display text-[11px] font-bold tracking-widest text-sky-300 uppercase ring-1 ring-sky-400/30">
        Top 25
      </span>
    );
  }
  return null;
}
