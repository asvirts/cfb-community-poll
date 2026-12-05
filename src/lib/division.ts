import { AP_TOP_25, FCS_TOP_25 } from "@/lib/poll";

export type Division = "FBS" | "FCS";

export type DivisionProfile = {
  id: Division;
  name: string;
  title: string;
  ballotTitle: string;
  seasonLabel: string;
  programsLabel: string;
  scoringLabel: string;
  standingsHref: "/" | "/fcs";
  ballotHref: "/ballot" | "/ballot/fcs";
  seed: readonly string[];
  pollShort: string;
  pollTitle: string;
  seedButton: string;
  savedSeed: string;
  emptyBanner: string;
  leaderSeed: string;
  podiumFallback: string;
  byeRank: number;
  playoffRank: number;
  byeCutline: string;
  playoffCutline: string;
  rankedCutline: string;
  cutlineCard: string;
  podiumTitle: string;
  legendBye: string;
  legendField: string;
  legendRanked: string;
  playoffStat: string;
  tierBye: string;
  tierField: string;
  comparisonHeader: string;
  comparisonNote: string;
  hero: string;
  ballotHero: string;
  ballotBadge: string;
};

export const DIVISION_PROFILES: Record<Division, DivisionProfile> = {
  FBS: {
    id: "FBS",
    name: "FBS",
    title: "The Poll",
    ballotTitle: "My ballot",
    seasonLabel: "2026 FBS Season",
    programsLabel: "138 Programs",
    scoringLabel: "#1 = 138 pts, last = 1",
    standingsHref: "/",
    ballotHref: "/ballot",
    seed: AP_TOP_25,
    pollShort: "AP",
    pollTitle: "Nov. 29 AP Poll",
    seedButton: "AP Seed",
    savedSeed: "Starts from the Nov. 29 AP Top 25",
    emptyBanner:
      "No ballots yet. This list starts from the Nov. 29 AP Top 25, then the rest of FBS in alphabetical order. Rank every team to open the poll.",
    leaderSeed: "Nov. 29 AP Poll #1 Seed",
    podiumFallback: "Pre-poll AP Top 4 seeds",
    byeRank: 4,
    playoffRank: 12,
    byeCutline: "▲ Top 4 First-Round Bye Cutline ▲",
    playoffCutline: "▲ 12-Team College Football Playoff Cutline ▲",
    rankedCutline: "▲ Top 25 National Poll Cutline — Others Receiving Votes Below ▲",
    cutlineCard: "CFP #12 Cutline",
    podiumTitle: "Top 4 — Projected First-Round Bye Seeds",
    legendBye: "#1–4 CFP Bye",
    legendField: "#5–12 CFP Field",
    legendRanked: "#13–25 Ranked",
    playoffStat: "CFP Top 12",
    tierBye: "CFP Bye",
    tierField: "CFP Top 12",
    comparisonHeader: "vs. AP (Nov. 29)",
    comparisonNote:
      "▲/▼ shows how many spots higher or lower fans rank a team than the Nov. 29 AP poll. NR means unranked there.",
    hero: "Fans rank all 138 FBS teams. #1 on a ballot earns 138 points, last earns 1, and the table adds up every ballot.",
    ballotHero:
      "Put every FBS team in order. A new ballot starts from the Nov. 29 AP Top 25, then the rest of FBS alphabetically. Saving again replaces your previous ballot. Unsaved changes are kept on this device until you save.",
    ballotBadge: "138 teams • #1 = 138 pts",
  },
  FCS: {
    id: "FCS",
    name: "FCS",
    title: "The FCS Poll",
    ballotTitle: "My FCS ballot",
    seasonLabel: "2026 FCS Season",
    programsLabel: "128 Programs",
    scoringLabel: "#1 = 128 pts, last = 1",
    standingsHref: "/fcs",
    ballotHref: "/ballot/fcs",
    seed: FCS_TOP_25,
    pollShort: "SP",
    pollTitle: "Nov. 23 Stats Perform Poll",
    seedButton: "Poll Seed",
    savedSeed: "Starts from the Nov. 23 Stats Perform Top 25",
    emptyBanner:
      "No FCS ballots yet. This list starts from the Nov. 23 Stats Perform Top 25, then the rest of FCS in alphabetical order. Rank every FCS team to open this board.",
    leaderSeed: "Nov. 23 Stats Perform #1 Seed",
    podiumFallback: "Pre-poll Stats Perform Top 4 seeds",
    byeRank: 8,
    playoffRank: 24,
    byeCutline: "▲ Top 8 First-Round Bye Cutline ▲",
    playoffCutline: "▲ 24-Team FCS Playoff Cutline ▲",
    rankedCutline: "▲ Top 25 National Poll Cutline — Others Receiving Votes Below ▲",
    cutlineCard: "Playoff #24 Cutline",
    podiumTitle: "Top 4 — Highest Championship Seeds",
    legendBye: "#1–8 Playoff Bye",
    legendField: "#9–24 Playoff Field",
    legendRanked: "#25 Ranked",
    playoffStat: "Playoff 24",
    tierBye: "Bye",
    tierField: "Playoff",
    comparisonHeader: "vs. SP (Nov. 23)",
    comparisonNote:
      "▲/▼ shows how many spots higher or lower fans rank a team than the Nov. 23 Stats Perform poll (SP). NR means unranked there.",
    hero: "Fans rank all 128 FCS teams. #1 on a ballot earns 128 points, last earns 1. FBS ballots count on their own poll.",
    ballotHero:
      "Put every FCS team in order. A new ballot starts from the Nov. 23 Stats Perform Top 25, then the rest of FCS alphabetically. This ballot is separate from your FBS ranking. Unsaved changes are kept on this device until you save.",
    ballotBadge: "128 teams • #1 = 128 pts",
  },
};

export function isDivision(value: string): value is Division {
  return value === "FBS" || value === "FCS";
}
