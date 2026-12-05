import { useMemo, useState } from "react";

import { BallotCta } from "@/components/ballot-cta";
import {
  ApComparisonBadge,
  ConferenceBadge,
  RankTierPill,
  TeamCrest,
} from "@/components/team-visuals";
import { DIVISION_PROFILES, type Division } from "@/lib/division";
import { startingOrder, type Standing } from "@/lib/poll";
import { getConferenceMeta, getTeamStyle } from "@/lib/team-meta";

type ViewTab = "all" | "top25" | "conferences";

export function PollBoard({
  standings,
  division,
  hasBallot,
}: {
  standings: Standing[];
  division: Division;
  hasBallot: boolean;
}) {
  const profile = DIVISION_PROFILES[division];
  const ballotCount = standings[0]?.ballot_count ?? 0;
  const hasBallots = ballotCount > 0;

  const ordered = useMemo(() => {
    return hasBallots ? standings : startingOrder(standings, profile.seed);
  }, [standings, hasBallots, profile.seed]);

  const [view, setView] = useState<ViewTab>("all");
  const [query, setQuery] = useState("");
  const [selectedConference, setSelectedConference] = useState<string>("");

  const teamCount = ordered.length;
  const maxPointsPerTeam = ballotCount * teamCount;
  const columnCount = hasBallots ? 7 : 5;

  // Map each team_id to its true overall rank
  const rankMap = useMemo(() => {
    const map = new Map<number, number>();
    ordered.forEach((team, idx) => {
      map.set(team.team_id, idx + 1);
    });
    return map;
  }, [ordered]);

  // Conference statistics
  const conferenceStats = useMemo(() => {
    const map = new Map<
      string,
      {
        conference: string;
        teamCount: number;
        top25Count: number;
        fieldCount: number;
        totalPoints: number;
        rankSum: number;
        bestTeam: Standing;
        bestRank: number;
      }
    >();

    ordered.forEach((team, idx) => {
      const rank = idx + 1;
      const existing = map.get(team.conference);
      if (!existing) {
        map.set(team.conference, {
          conference: team.conference,
          teamCount: 1,
          top25Count: rank <= 25 ? 1 : 0,
          fieldCount: rank <= profile.playoffRank ? 1 : 0,
          totalPoints: team.points,
          rankSum: rank,
          bestTeam: team,
          bestRank: rank,
        });
      } else {
        existing.teamCount += 1;
        if (rank <= 25) existing.top25Count += 1;
        if (rank <= profile.playoffRank) existing.fieldCount += 1;
        existing.totalPoints += team.points;
        existing.rankSum += rank;
      }
    });

    return Array.from(map.values()).sort((a, b) => {
      const avgA = a.rankSum / a.teamCount;
      const avgB = b.rankSum / b.teamCount;
      return avgA - avgB;
    });
  }, [ordered, profile.playoffRank]);

  const needle = query.trim().toLowerCase();
  const filteredTeams = useMemo(() => {
    return ordered.filter((team) => {
      const rank = rankMap.get(team.team_id) ?? 999;
      if (view === "top25" && rank > 25) return false;
      if (selectedConference && team.conference !== selectedConference) {
        return false;
      }
      if (needle) {
        const style = getTeamStyle(team.name);
        const matches =
          team.name.toLowerCase().includes(needle) ||
          team.conference.toLowerCase().includes(needle) ||
          style.mascot.toLowerCase().includes(needle) ||
          style.abbrev.toLowerCase().includes(needle);
        if (!matches) return false;
      }
      return true;
    });
  }, [ordered, rankMap, view, selectedConference, needle]);

  const leader = ordered[0];
  const cutlineTeam = ordered[profile.playoffRank - 1];
  const firstOutTeam = ordered[profile.playoffRank];
  const topConf = conferenceStats[0];

  const isUnfilteredList = selectedConference === "" && needle === "" && view === "all";

  function resetFilters() {
    setQuery("");
    setSelectedConference("");
    setView("all");
  }

  const tabClass = (active: boolean) =>
    `rounded-lg px-3 py-1.5 font-display text-sm font-semibold tracking-wider uppercase transition ${
      active ? "bg-gold text-field shadow-sm" : "text-muted hover:text-cream"
    }`;

  return (
    <div className="flex flex-col gap-6">
      {/* Status banner when there are no ballots yet */}
      {!hasBallots ? (
        <div className="rounded-2xl border border-gold/40 bg-gradient-to-r from-gold/15 via-card to-card p-5 shadow-lg">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <p className="font-display text-sm font-bold tracking-wider text-gold uppercase">
                No ballots yet
              </p>
              <p className="text-sm leading-relaxed text-cream/90">{profile.emptyBanner}</p>
            </div>
            <BallotCta division={division} hasBallot={hasBallot} />
          </div>
        </div>
      ) : null}

      {/* Summary cards: two on phones, four from small screens up */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-card/90 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-semibold tracking-widest text-muted uppercase">
              Ballots
            </span>
            {hasBallots ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                LIVE
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-line bg-field/60 px-2 py-0.5 font-mono text-xs text-muted">
                WAITING
              </span>
            )}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold tracking-tight text-cream">
              {ballotCount.toLocaleString()}
            </span>
            <span className="text-xs text-muted">
              {ballotCount === 1 ? "ballot submitted" : "ballots submitted"}
            </span>
          </div>
          <p className="mt-2 border-t border-line/60 pt-2 text-xs text-muted">
            The standings update every time a ballot is saved.
          </p>
        </div>

        {leader ? (
          <div className="flex flex-col justify-between rounded-2xl border border-gold/35 bg-gradient-to-br from-gold/12 via-card to-card p-4 shadow-sm">
            <span className="font-display text-xs font-semibold tracking-widest text-gold uppercase">
              {hasBallots ? "#1 with the fans" : "#1 before any ballots"}
            </span>
            <div className="mt-2 flex items-center gap-3">
              <TeamCrest name={leader.name} size="md" />
              <div className="min-w-0">
                <p className="truncate font-display text-xl leading-tight font-bold text-cream uppercase">
                  {leader.name}
                </p>
                <p className="truncate text-xs text-muted">
                  {getTeamStyle(leader.name).mascot} • {leader.conference}
                </p>
              </div>
            </div>
            <p className="mt-2 border-t border-line/60 pt-2 font-mono text-xs text-gold/90">
              {hasBallots
                ? `${leader.points.toLocaleString()} pts • ${leader.first_place_votes} first-place ${leader.first_place_votes === 1 ? "vote" : "votes"}`
                : profile.leaderSeed}
            </p>
          </div>
        ) : null}

        {cutlineTeam ? (
          <div className="hidden flex-col justify-between rounded-2xl border border-line bg-card/90 p-4 shadow-sm sm:flex">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-semibold tracking-widest text-muted uppercase">
                {profile.cutlineCard}
              </span>
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                LAST IN
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <TeamCrest name={cutlineTeam.name} size="md" />
              <div className="min-w-0">
                <p className="truncate font-display text-xl leading-tight font-bold text-cream uppercase">
                  #{profile.playoffRank} {cutlineTeam.name}
                </p>
                <p className="truncate text-xs text-muted">
                  First out: #{profile.playoffRank + 1} {firstOutTeam?.name ?? "—"}
                </p>
              </div>
            </div>
            <p className="mt-2 border-t border-line/60 pt-2 font-mono text-xs text-muted">
              {hasBallots && firstOutTeam
                ? `${(cutlineTeam.points - firstOutTeam.points).toLocaleString()} pts ahead of #${profile.playoffRank + 1}`
                : `${cutlineTeam.conference} • ${profile.pollShort} #${profile.playoffRank} before any ballots`}
            </p>
          </div>
        ) : null}

        {topConf ? (
          <div className="hidden flex-col justify-between rounded-2xl border border-line bg-card/90 p-4 shadow-sm sm:flex">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-semibold tracking-widest text-muted uppercase">
                Strongest conference
              </span>
              <ConferenceBadge conference={topConf.conference} />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold text-cream">
                {(topConf.rankSum / topConf.teamCount).toFixed(1)}
              </span>
              <span className="text-xs text-muted">average team rank</span>
            </div>
            <p className="mt-2 border-t border-line/60 pt-2 font-mono text-xs text-muted">
              {topConf.top25Count} in Top 25 • Led by #{topConf.bestRank} {topConf.bestTeam.name}
            </p>
          </div>
        ) : null}
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card/95 p-3 shadow-md sm:p-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <fieldset
            aria-label="View"
            className="flex min-w-0 flex-wrap items-center gap-1 rounded-xl border border-line bg-field p-1"
          >
            <button
              type="button"
              aria-pressed={view === "all"}
              onClick={() => setView("all")}
              className={tabClass(view === "all")}
            >
              All {teamCount}
            </button>
            <button
              type="button"
              aria-pressed={view === "top25"}
              onClick={() => setView("top25")}
              className={tabClass(view === "top25")}
            >
              Top 25
            </button>
            <button
              type="button"
              aria-pressed={view === "conferences"}
              onClick={() => setView("conferences")}
              className={tabClass(view === "conferences")}
            >
              Conferences
            </button>
          </fieldset>

          {view !== "conferences" ? (
            <div className="relative flex-1 lg:max-w-md">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search team, mascot, or conference…"
                aria-label="Search teams in standings"
                className="w-full rounded-xl border border-line bg-field px-3.5 py-2 text-sm text-cream transition outline-none placeholder:text-muted focus:border-gold"
              />
            </div>
          ) : null}
        </div>

        {/* Conference filter */}
        {view !== "conferences" ? (
          <fieldset
            aria-label="Filter by conference"
            className="flex min-w-0 items-center gap-1.5 overflow-x-auto pt-0.5 pb-1"
          >
            <button
              type="button"
              aria-pressed={selectedConference === ""}
              onClick={() => setSelectedConference("")}
              className={`shrink-0 rounded-lg border px-2.5 py-1 font-display text-xs font-semibold tracking-wider uppercase transition ${
                selectedConference === ""
                  ? "border-gold bg-gold/20 text-gold"
                  : "border-line bg-field/60 text-muted hover:border-line-bright hover:text-cream"
              }`}
            >
              All conferences
            </button>
            {conferenceStats.map((stat) => {
              const active = selectedConference === stat.conference;
              const meta = getConferenceMeta(stat.conference);
              return (
                <button
                  key={stat.conference}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedConference(active ? "" : stat.conference)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1 font-display text-xs font-semibold tracking-wider uppercase transition ${
                    active
                      ? "border-gold bg-gold/20 text-gold"
                      : "border-line bg-field/60 text-muted hover:border-line-bright hover:text-cream"
                  }`}
                >
                  <span
                    className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: meta.accent }}
                  />
                  {stat.conference} <span className="font-mono text-xs">({stat.teamCount})</span>
                </button>
              );
            })}
          </fieldset>
        ) : null}
      </div>

      {view === "conferences" ? (
        <section
          aria-label="Conference rankings"
          className="overflow-hidden rounded-2xl border border-line bg-card shadow-lg"
        >
          <div className="border-b border-line bg-field-elevated px-5 py-3.5">
            <h2 className="font-display text-xl font-bold tracking-wider text-cream uppercase">
              Conference rankings
            </h2>
            <p className="text-xs text-muted">
              Ordered by the average fan-poll rank of each conference's teams. Choose a conference
              to see its teams.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left md:min-w-[42rem]">
              <thead className="border-b border-line bg-field/60 font-display text-xs tracking-wider text-muted uppercase">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Conference</th>
                  <th className="hidden px-4 py-3 text-right sm:table-cell">Teams</th>
                  <th className="px-4 py-3 text-right">Avg Rank</th>
                  <th className="hidden px-4 py-3 text-right sm:table-cell">Top 25</th>
                  <th className="hidden px-4 py-3 text-right sm:table-cell">
                    {profile.playoffStat}
                  </th>
                  <th className="hidden px-4 py-3 md:table-cell">Highest Ranked Team</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-sm">
                {conferenceStats.map((stat, idx) => (
                  <tr key={stat.conference} className="transition hover:bg-card-hover">
                    <td className="px-4 py-3 font-display text-lg font-bold text-gold">
                      #{idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedConference(stat.conference);
                          setView("all");
                        }}
                        aria-label={`Show ${stat.conference} teams`}
                        className="rounded-md transition hover:brightness-125"
                      >
                        <ConferenceBadge conference={stat.conference} />
                      </button>
                    </td>
                    <td className="hidden px-4 py-3 text-right font-mono text-muted sm:table-cell">
                      {stat.teamCount}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-cream">
                      {(stat.rankSum / stat.teamCount).toFixed(1)}
                    </td>
                    <td className="hidden px-4 py-3 text-right font-mono text-emerald-300 sm:table-cell">
                      {stat.top25Count}
                    </td>
                    <td className="hidden px-4 py-3 text-right font-mono text-gold sm:table-cell">
                      {stat.fieldCount}
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <div className="flex items-center gap-2.5">
                        <TeamCrest name={stat.bestTeam.name} size="sm" />
                        <span className="font-semibold text-cream">
                          #{stat.bestRank} {stat.bestTeam.name}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-xl">
          <div className="flex flex-col gap-2 border-b border-line bg-field-elevated px-4 py-3 text-xs text-muted">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-semibold text-cream">
                Showing {filteredTeams.length} of {ordered.length} {profile.name} teams
                {selectedConference ? (
                  <>
                    {" "}
                    in <strong className="text-gold">{selectedConference}</strong>
                  </>
                ) : null}
              </span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-gold" /> {profile.legendBye}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> {profile.legendField}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-400" /> {profile.legendRanked}
                </span>
              </div>
            </div>
            <p className="hidden md:block">{profile.comparisonNote}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left md:min-w-[44rem]">
              <thead className="border-b border-line bg-field/80 font-display text-xs tracking-wider text-muted uppercase">
                <tr>
                  <th className="w-14 px-3 py-3 font-semibold sm:w-20 sm:px-4">Rank</th>
                  <th className="px-3 py-3 font-semibold sm:px-4">Team</th>
                  <th className="hidden px-4 py-3 font-semibold md:table-cell">Conference</th>
                  <th className="hidden px-4 py-3 font-semibold md:table-cell">
                    {profile.comparisonHeader}
                  </th>
                  {hasBallots ? (
                    <>
                      <th className="px-3 py-3 text-right font-semibold sm:px-4">Points</th>
                      <th className="hidden px-4 py-3 text-right font-semibold md:table-cell">
                        Avg Rank
                      </th>
                      <th className="hidden px-4 py-3 text-right font-semibold sm:table-cell">
                        1st Place
                      </th>
                    </>
                  ) : (
                    <th className="px-3 py-3 text-right font-semibold sm:px-4">
                      Points at this rank
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredTeams.map((team) => {
                  const rank = rankMap.get(team.team_id) ?? 1;
                  const style = getTeamStyle(team.name);
                  const pct =
                    hasBallots && maxPointsPerTeam > 0
                      ? Math.min(100, (team.points / maxPointsPerTeam) * 100)
                      : Math.max(4, ((teamCount - rank + 1) / teamCount) * 100);
                  const avgRank =
                    hasBallots && ballotCount > 0
                      ? teamCount + 1 - team.points / ballotCount
                      : rank;

                  return (
                    <TeamRowGroup
                      key={team.team_id}
                      team={team}
                      rank={rank}
                      mascot={style.mascot}
                      hasBallots={hasBallots}
                      pct={pct}
                      avgRank={avgRank}
                      teamCount={teamCount}
                      columnCount={columnCount}
                      profile={profile}
                      showByeCutline={isUnfilteredList && rank === profile.byeRank}
                      showPlayoffCutline={isUnfilteredList && rank === profile.playoffRank}
                      showTop25Cutline={isUnfilteredList && rank === 25}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredTeams.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <p className="font-display text-xl font-semibold text-cream">
                No {profile.name} teams match that filter
              </p>
              <p className="text-sm text-muted">Clear the search or choose All conferences.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 rounded-lg border border-gold/40 bg-gold/15 px-4 py-1.5 font-display text-xs font-bold tracking-wider text-gold uppercase hover:bg-gold/25"
              >
                Reset filters
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function TeamRowGroup({
  team,
  rank,
  mascot,
  hasBallots,
  pct,
  avgRank,
  teamCount,
  columnCount,
  profile,
  showByeCutline,
  showPlayoffCutline,
  showTop25Cutline,
}: {
  team: Standing;
  rank: number;
  mascot: string;
  hasBallots: boolean;
  pct: number;
  avgRank: number;
  teamCount: number;
  columnCount: number;
  profile: (typeof DIVISION_PROFILES)[Division];
  showByeCutline: boolean;
  showPlayoffCutline: boolean;
  showTop25Cutline: boolean;
}) {
  const rankBadgeColor =
    rank <= profile.byeRank
      ? "text-gold font-bold"
      : rank <= profile.playoffRank
        ? "text-emerald-300 font-bold"
        : rank <= 25
          ? "text-sky-300 font-semibold"
          : "text-muted";

  return (
    <>
      <tr className="group border-t border-line/70 transition-colors hover:bg-card-hover">
        <td className="px-3 py-3 sm:px-4">
          <div className="flex items-center gap-2">
            <span className={`font-display text-2xl leading-none tabular-nums ${rankBadgeColor}`}>
              {rank}
            </span>
          </div>
        </td>
        <td className="px-3 py-3 sm:px-4">
          <div className="flex items-center gap-3">
            <TeamCrest name={team.name} size="sm" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-cream">{team.name}</span>
                <RankTierPill
                  rank={rank}
                  byeRank={profile.byeRank}
                  playoffRank={profile.playoffRank}
                  byeLabel={profile.tierBye}
                  fieldLabel={profile.tierField}
                />
              </div>
              <p className="text-xs text-muted">
                <span className="md:hidden">{team.conference}</span>
                <span className="hidden md:inline">{mascot}</span>
              </p>
            </div>
          </div>
        </td>
        <td className="hidden px-4 py-3 md:table-cell">
          <ConferenceBadge conference={team.conference} />
        </td>
        <td className="hidden px-4 py-3 md:table-cell">
          <ApComparisonBadge
            teamName={team.name}
            communityRank={rank}
            hasBallots={hasBallots}
            pollShort={profile.pollShort}
            pollTitle={profile.pollTitle}
            seed={profile.seed}
          />
        </td>
        {hasBallots ? (
          <>
            <td className="px-3 py-3 text-right sm:px-4">
              <div className="inline-flex flex-col items-end gap-1">
                <span className="font-mono text-sm font-semibold text-cream tabular-nums">
                  {team.points.toLocaleString()}
                </span>
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-field sm:w-24">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold/80 to-gold"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            </td>
            <td className="hidden px-4 py-3 text-right font-mono text-xs text-muted tabular-nums md:table-cell">
              #{avgRank.toFixed(1)}
            </td>
            <td className="hidden px-4 py-3 text-right font-mono text-sm tabular-nums sm:table-cell">
              {team.first_place_votes > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-gold/40 bg-gold/15 px-2 py-0.5 font-bold text-gold">
                  ★ {team.first_place_votes}
                </span>
              ) : (
                <span className="text-muted">0</span>
              )}
            </td>
          </>
        ) : (
          <td className="px-3 py-3 text-right font-mono text-xs text-muted tabular-nums sm:px-4">
            {teamCount - rank + 1} pts
          </td>
        )}
      </tr>

      {showByeCutline ? (
        <tr aria-hidden="true" className="bg-gold/10">
          <td
            colSpan={columnCount}
            className="border-y border-gold/40 px-4 py-1.5 text-center font-display text-xs font-bold tracking-[0.2em] text-gold uppercase"
          >
            {profile.byeCutline}
          </td>
        </tr>
      ) : null}

      {showPlayoffCutline ? (
        <tr aria-hidden="true" className="bg-emerald-500/10">
          <td
            colSpan={columnCount}
            className="border-y border-emerald-400/40 px-4 py-1.5 text-center font-display text-xs font-bold tracking-[0.2em] text-emerald-300 uppercase"
          >
            {profile.playoffCutline}
          </td>
        </tr>
      ) : null}

      {showTop25Cutline ? (
        <tr aria-hidden="true" className="bg-sky-500/10">
          <td
            colSpan={columnCount}
            className="border-y border-sky-400/40 px-4 py-1.5 text-center font-display text-xs font-bold tracking-[0.2em] text-sky-300 uppercase"
          >
            {profile.rankedCutline}
          </td>
        </tr>
      ) : null}
    </>
  );
}
