import type { ReactNode } from "react";

import { AP_TOP_25 } from "@/lib/poll";
import { getConferenceMeta, getTeamStyle } from "@/lib/team-meta";

/** Picks dark stadium ink or crisp white based on sRGB relative luminance of a hex color. */
export function getContrastText(hex: string): "#121613" | "#ffffff" {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#ffffff";
  const channels = [0, 2, 4].map((offset) => {
    const value = Number.parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return luminance > 0.36 ? "#121613" : "#ffffff";
}

export function TeamCrest({
  name,
  size = "md",
}: {
  name: string;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const style = getTeamStyle(name);
  const ink = getContrastText(style.primary);
  const isLightFill = ink === "#121613";

  const dimensions =
    size === "xs"
      ? "h-6 w-8 text-[9px] rounded"
      : size === "sm"
        ? "h-8 w-10 text-[11px] rounded-md"
        : size === "lg"
          ? "h-12 w-14 text-sm rounded-lg"
          : "h-10 w-12 text-xs rounded-md";

  const stripeWidth = size === "xs" ? "w-1" : size === "lg" ? "w-2" : "w-1.5";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden font-display font-extrabold tracking-wider uppercase ring-1 ring-black/15 select-none ring-inset ${dimensions}`}
      style={{
        backgroundColor: style.primary,
        color: ink,
      }}
      aria-hidden="true"
    >
      {/* Varsity helmet stripe along the left edge */}
      <span
        className={`pointer-events-none absolute inset-y-0 left-0 ${stripeWidth}`}
        style={{ backgroundColor: style.secondary }}
      />
      {/* Hairline highlight separating the stripe */}
      <span
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/20"
        aria-hidden="true"
      />
      <span
        className={`relative z-10 pl-1 leading-none ${
          isLightFill ? "" : "drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]"
        }`}
      >
        {style.abbrev}
      </span>
    </div>
  );
}

export function ConferenceBadge({
  conference,
  compact = false,
}: {
  conference: string;
  compact?: boolean;
}) {
  const meta = getConferenceMeta(conference);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border border-rule bg-paper-alt/70 font-display font-bold tracking-wider text-ink-soft uppercase ${
        compact ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-xs"
      }`}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-[2px] ring-1 ring-black/15"
        style={{ backgroundColor: meta.accent }}
        aria-hidden="true"
      />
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
  const base =
    "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] leading-tight tabular-nums";

  if (!hasBallots) {
    if (seedRank !== null) {
      return (
        <Badge
          className={`${base} border-brass/30 bg-brass-soft font-semibold text-brass`}
          description={`#${seedRank} in the ${pollTitle}`}
        >
          {pollShort} #{seedRank}
        </Badge>
      );
    }
    return (
      <Badge
        className={`${base} border-rule bg-paper-alt/60 text-muted`}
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
          className={`${base} border-turf/30 bg-turf-soft font-semibold text-turf`}
          description={`Fans rank them in the Top 25; unranked in the ${pollTitle}`}
        >
          ★ {pollShort} NR
        </Badge>
      );
    }
    return (
      <Badge
        className={`${base} border-rule/80 bg-paper-alt/40 text-muted`}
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
        className={`${base} border-rule bg-paper-alt/60 text-muted`}
        description={`Same spot as the ${pollTitle}, #${seedRank}`}
      >
        = {pollShort} #{seedRank}
      </Badge>
    );
  }

  if (delta > 0) {
    return (
      <Badge
        className={`${base} border-turf/30 bg-turf-soft font-semibold text-turf`}
        description={`${delta} ${delta === 1 ? "spot" : "spots"} higher than the ${pollTitle}, #${seedRank}`}
      >
        ▲{delta}{" "}
        <span className="font-normal text-turf/80">
          {pollShort} #{seedRank}
        </span>
      </Badge>
    );
  }

  return (
    <Badge
      className={`${base} border-crimson/25 bg-crimson-soft font-semibold text-crimson`}
      description={`${-delta} ${delta === -1 ? "spot" : "spots"} lower than the ${pollTitle}, #${seedRank}`}
    >
      ▼{-delta}{" "}
      <span className="font-normal text-crimson/80">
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
      <span className="inline-flex items-center rounded border border-brass/30 bg-brass-soft px-1.5 py-0.5 font-display text-[10px] leading-none font-bold tracking-widest text-brass uppercase">
        {byeLabel}
      </span>
    );
  }
  if (rank <= playoffRank) {
    return (
      <span className="inline-flex items-center rounded border border-turf/25 bg-turf-soft px-1.5 py-0.5 font-display text-[10px] leading-none font-bold tracking-widest text-turf uppercase">
        {fieldLabel}
      </span>
    );
  }
  if (rank <= 25) {
    return (
      <span className="inline-flex items-center rounded border border-navy/25 bg-navy-soft px-1.5 py-0.5 font-display text-[10px] leading-none font-bold tracking-widest text-navy uppercase">
        Top 25
      </span>
    );
  }
  return null;
}
