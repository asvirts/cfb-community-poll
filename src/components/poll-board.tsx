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

type ViewTab = "all" | "playoff" | "top25" | "conferences";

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

  const rankMap = useMemo(() => {
    const map = new Map<number, number>();
    ordered.forEach((team, idx) => {
      map.set(team.team_id, idx + 1);
    });
    return map;
  }, [ordered]);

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
      if (view === "playoff" && rank > profile.playoffRank) return false;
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
  }, [ordered, rankMap, view, profile.playoffRank, selectedConference, needle]);

  const topFour = ordered.slice(0, 4);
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

  function focusConference(conferenceName: string) {
    setSelectedConference(conferenceName);
    setView("all");
  }

  const tabClass = (active: boolean) =>
    `rounded px-3 py-1.5 font-display text-sm font-bold tracking-wider uppercase transition ${
      active ? "bg-stadium text-cream shadow-xs" : "text-muted hover:bg-paper-alt hover:text-ink"
    }`;

  return (
    <div className="flex flex-col gap-7">
      {/* Opening banner when there are no ballots yet */}
      {!hasBallots ? (
        <div className="rounded-lg border border-brass/35 bg-brass-soft/80 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <p className="font-display text-xs font-extrabold tracking-widest text-brass uppercase">
                Opening the poll · No ballots yet
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
                {profile.emptyBanner}
              </p>
            </div>
            <BallotCta division={division} hasBallot={hasBallot} />
          </div>
        </div>
      ) : null}

      {/* Top 4 Championship Spotlight */}
      {topFour.length > 0 ? (
        <section aria-label="Top four teams" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-sm font-extrabold tracking-[0.14em] text-ink uppercase">
              {hasBallots ? profile.podiumTitle : profile.podiumFallback}
            </h2>
            <div className="yard-hash hidden h-2 flex-1 sm:block" aria-hidden="true" />
            <span className="font-mono text-[11px] font-medium text-muted uppercase">
              Top 4 Seeds
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {topFour.map((team, idx) => {
              const rank = idx + 1;
              const style = getTeamStyle(team.name);
              const isLeader = rank === 1;
              return (
                <article
                  key={team.team_id}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-lg border bg-surface shadow-xs transition-shadow hover:shadow-md ${
                    isLeader ? "border-ink/40 ring-1 ring-gold/40" : "border-rule"
                  }`}
                >
                  {/* School color ribbon */}
                  <div className="flex h-1.5 w-full" aria-hidden="true">
                    <span className="flex-1" style={{ backgroundColor: style.primary }} />
                    <span className="w-8" style={{ backgroundColor: style.secondary }} />
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={`font-display text-3xl leading-none font-extrabold tabular-nums ${
                            isLeader ? "text-brass" : "text-ink"
                          }`}
                        >
                          #{rank}
                        </span>
                        {isLeader ? (
                          <span className="rounded bg-brass-soft px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-brass uppercase">
                            {hasBallots ? "LEADER" : "SEED"}
                          </span>
                        ) : null}
                      </div>
                      <ApComparisonBadge
                        teamName={team.name}
                        communityRank={rank}
                        hasBallots={hasBallots}
                        pollShort={profile.pollShort}
                        pollTitle={profile.pollTitle}
                        seed={profile.seed}
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <TeamCrest name={team.name} size="md" />
                      <div className="min-w-0">
                        <h3 className="truncate font-serif text-lg leading-tight font-bold text-ink">
                          {team.name}
                        </h3>
                        <p className="truncate text-xs text-muted">
                          {style.mascot} · {team.conference}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-rule/80 pt-2.5 font-mono text-xs">
                      {hasBallots ? (
                        <>
                          <span className="font-semibold text-ink tabular-nums">
                            {team.points.toLocaleString()} pts
                          </span>
                          {team.first_place_votes > 0 ? (
                            <span className="font-bold text-brass tabular-nums">
                              ★ {team.first_place_votes} 1st
                            </span>
                          ) : (
                            <span className="text-muted">
                              avg #{(teamCount + 1 - team.points / ballotCount).toFixed(1)}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="text-muted">{profile.pollShort} Seed</span>
                          <span className="font-semibold text-ink tabular-nums">
                            {teamCount - rank + 1} pts/ballot
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Compact broadsheet telemetry rail */}
      <section
        aria-label="Poll snapshot"
        className="grid grid-cols-1 divide-y divide-rule border-y-2 border-ink bg-surface sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div className="flex flex-col justify-between gap-1 px-4 py-3.5 sm:border-b sm:border-rule lg:border-b-0">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold tracking-widest text-muted uppercase">
              Ballots Cast
            </span>
            <span
              className={`font-mono text-[10px] font-bold uppercase ${
                hasBallots ? "text-turf" : "text-brass"
              }`}
            >
              {hasBallots ? "Live" : "Opening"}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl leading-none font-extrabold text-ink tabular-nums">
              {ballotCount.toLocaleString()}
            </span>
            <span className="text-xs text-muted">
              {ballotCount === 1 ? "ballot counted" : "ballots counted"}
            </span>
          </div>
          <p className="text-[11px] text-muted">Updates live on every saved ballot</p>
        </div>

        {leader ? (
          <div className="flex flex-col justify-between gap-1 px-4 py-3.5 sm:border-b sm:border-l sm:border-rule lg:border-b-0 lg:border-l-0">
            <span className="font-mono text-[10px] font-semibold tracking-widest text-brass uppercase">
              {hasBallots ? "#1 Overall" : "Top Pre-Poll Seed"}
            </span>
            <p className="truncate font-serif text-xl leading-tight font-bold text-ink">
              {leader.name}
            </p>
            <p className="truncate font-mono text-[11px] text-muted">
              {hasBallots
                ? `${leader.points.toLocaleString()} pts · ${leader.first_place_votes} first-place`
                : profile.leaderSeed}
            </p>
          </div>
        ) : null}

        {cutlineTeam ? (
          <div className="flex flex-col justify-between gap-1 px-4 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-muted uppercase">
                {profile.cutlineCard}
              </span>
              <span className="font-mono text-[10px] font-bold text-turf uppercase">Last In</span>
            </div>
            <p className="truncate font-serif text-xl leading-tight font-bold text-ink">
              #{profile.playoffRank} {cutlineTeam.name}
            </p>
            <p className="truncate font-mono text-[11px] text-muted">
              {hasBallots && firstOutTeam
                ? `+${(cutlineTeam.points - firstOutTeam.points).toLocaleString()} pts over #${profile.playoffRank + 1} ${firstOutTeam.name}`
                : `First out: #${profile.playoffRank + 1} ${firstOutTeam?.name ?? "—"}`}
            </p>
          </div>
        ) : null}

        {topConf ? (
          <button
            type="button"
            onClick={() => focusConference(topConf.conference)}
            className="flex flex-col justify-between gap-1 px-4 py-3.5 text-left transition hover:bg-surface-hover sm:border-l sm:border-rule lg:border-l-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-widest text-muted uppercase">
                Strongest Conf.
              </span>
              <ConferenceBadge conference={topConf.conference} compact />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl leading-none font-extrabold text-ink tabular-nums">
                {(topConf.rankSum / topConf.teamCount).toFixed(1)}
              </span>
              <span className="text-xs text-muted">avg team rank</span>
            </div>
            <p className="truncate font-mono text-[11px] text-muted">
              {topConf.top25Count} in Top 25 · Led by #{topConf.bestRank} {topConf.bestTeam.name}
            </p>
          </button>
        ) : null}
      </section>

      {/* Filter & View Controls */}
      <div className="flex flex-col gap-3 rounded-lg border border-rule bg-surface p-3.5 shadow-xs sm:p-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <fieldset
            aria-label="View"
            className="flex min-w-0 flex-wrap items-center gap-1 rounded-md border border-rule bg-paper p-1"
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
              aria-pressed={view === "playoff"}
              onClick={() => setView("playoff")}
              className={tabClass(view === "playoff")}
            >
              {profile.playoffStat}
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
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search team, mascot, or conference…"
                aria-label="Search teams in standings"
                className="w-full rounded-md border border-rule bg-paper py-2 pr-8 pl-9 text-sm text-ink transition outline-none placeholder:text-muted focus:border-ink focus:bg-surface"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded px-1 text-base leading-none text-muted hover:text-ink"
                >
                  ×
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Conference filter strip */}
        {view !== "conferences" ? (
          <fieldset
            aria-label="Filter by conference"
            className="flex min-w-0 items-center gap-1.5 overflow-x-auto border-t border-rule/70 pt-2.5 pb-0.5"
          >
            <button
              type="button"
              aria-pressed={selectedConference === ""}
              onClick={() => setSelectedConference("")}
              className={`shrink-0 rounded border px-2.5 py-1 font-display text-xs font-bold tracking-wider uppercase transition ${
                selectedConference === ""
                  ? "border-ink bg-stadium text-cream"
                  : "border-rule bg-paper text-muted hover:border-ink/50 hover:text-ink"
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
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded border px-2.5 py-1 font-display text-xs font-bold tracking-wider uppercase transition ${
                    active
                      ? "border-ink bg-stadium text-cream"
                      : "border-rule bg-paper text-ink-soft hover:border-ink/50 hover:bg-paper-alt"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-[2px] ring-1 ring-black/15"
                    style={{ backgroundColor: meta.accent }}
                    aria-hidden="true"
                  />
                  {stat.conference}{" "}
                  <span
                    className={`font-mono text-[11px] font-medium ${
                      active ? "text-cream/70" : "text-muted"
                    }`}
                  >
                    {stat.teamCount}
                  </span>
                </button>
              );
            })}
          </fieldset>
        ) : null}
      </div>

      {/* Main Ledger: Conferences OR Standings */}
      {view === "conferences" ? (
        <section
          aria-label="Conference rankings"
          className="overflow-hidden rounded-lg border border-t-2 border-rule border-t-ink bg-surface shadow-xs"
        >
          <div className="flex flex-col gap-1 border-b border-rule bg-paper-alt/60 px-5 py-3.5">
            <h2 className="font-serif text-xl font-bold text-ink">Conference Strength Index</h2>
            <p className="text-xs text-muted">
              Ordered by the average fan-poll rank of each conference&apos;s programs. Click any
              conference to inspect its teams.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left md:min-w-[44rem]">
              <thead className="border-b border-rule bg-paper font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">
                <tr>
                  <th className="w-16 px-4 py-3">Rank</th>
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
              <tbody className="divide-y divide-rule/80 text-sm">
                {conferenceStats.map((stat, idx) => {
                  const avg = stat.rankSum / stat.teamCount;
                  const strengthPct = Math.max(
                    8,
                    Math.min(100, ((teamCount - avg) / teamCount) * 100),
                  );
                  const meta = getConferenceMeta(stat.conference);
                  return (
                    <tr key={stat.conference} className="transition-colors hover:bg-surface-hover">
                      <td className="px-4 py-3 font-display text-xl font-extrabold text-ink tabular-nums">
                        #{idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => focusConference(stat.conference)}
                          aria-label={`Show ${stat.conference} teams`}
                          className="group flex flex-col items-start gap-1 text-left"
                        >
                          <ConferenceBadge conference={stat.conference} />
                          <span className="text-[11px] text-muted transition-colors group-hover:text-ink">
                            {meta.label}
                          </span>
                        </button>
                      </td>
                      <td className="hidden px-4 py-3 text-right font-mono text-muted tabular-nums sm:table-cell">
                        {stat.teamCount}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-col items-end gap-1">
                          <span className="font-mono font-bold text-ink tabular-nums">
                            {avg.toFixed(1)}
                          </span>
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-paper-alt">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${strengthPct}%`,
                                backgroundColor: meta.accent,
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 text-right font-mono font-semibold text-turf tabular-nums sm:table-cell">
                        {stat.top25Count}
                      </td>
                      <td className="hidden px-4 py-3 text-right font-mono font-semibold text-brass tabular-nums sm:table-cell">
                        {stat.fieldCount}
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        <div className="flex items-center gap-2.5">
                          <TeamCrest name={stat.bestTeam.name} size="sm" />
                          <span className="font-semibold text-ink">
                            <span className="font-mono text-xs text-muted">#{stat.bestRank}</span>{" "}
                            {stat.bestTeam.name}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section
          aria-label={`${profile.name} standings`}
          className="overflow-hidden rounded-lg border border-t-2 border-rule border-t-ink bg-surface shadow-xs"
        >
          {/* Table metadata & legend strip */}
          <div className="flex flex-col gap-2 border-b border-rule bg-paper-alt/55 px-4 py-3 text-xs text-muted">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 font-mono font-semibold text-ink">
                <span>
                  Showing {filteredTeams.length} of {ordered.length} {profile.name} teams
                </span>
                {selectedConference ? (
                  <button
                    type="button"
                    onClick={() => setSelectedConference("")}
                    className="inline-flex items-center gap-1 rounded border border-ink/20 bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink transition hover:border-ink"
                  >
                    {selectedConference} <span aria-hidden="true">×</span>
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-1 rounded-xs bg-gold" aria-hidden="true" />{" "}
                  {profile.legendBye}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-1 rounded-xs bg-turf" aria-hidden="true" />{" "}
                  {profile.legendField}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-1 rounded-xs bg-navy" aria-hidden="true" />{" "}
                  {profile.legendRanked}
                </span>
              </div>
            </div>
            <p className="hidden text-[11px] text-muted md:block">{profile.comparisonNote}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left md:min-w-[46rem]">
              <thead className="border-b border-rule bg-paper font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">
                <tr>
                  <th className="w-16 px-3 py-3 sm:w-20 sm:px-4">Rk</th>
                  <th className="px-3 py-3 sm:px-4">Program</th>
                  <th className="hidden px-4 py-3 md:table-cell">Conference</th>
                  <th className="hidden px-4 py-3 md:table-cell">{profile.comparisonHeader}</th>
                  {hasBallots ? (
                    <>
                      <th className="px-3 py-3 text-right sm:px-4">Points</th>
                      <th className="hidden px-4 py-3 text-right md:table-cell">Avg Rk</th>
                      <th className="hidden px-4 py-3 text-right sm:table-cell">1st Place</th>
                    </>
                  ) : (
                    <th className="px-3 py-3 text-right sm:px-4">Pts at rank</th>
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
                      teamPrimary={style.primary}
                      hasBallots={hasBallots}
                      pct={pct}
                      avgRank={avgRank}
                      teamCount={teamCount}
                      columnCount={columnCount}
                      profile={profile}
                      onConferenceClick={focusConference}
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
            <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
              <p className="font-serif text-xl font-bold text-ink">
                No {profile.name} teams match that filter
              </p>
              <p className="text-sm text-muted">Clear the search or choose All conferences.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 rounded-md bg-stadium px-4 py-1.5 font-display text-xs font-bold tracking-wider text-cream uppercase transition hover:bg-ink-soft"
              >
                Reset filters
              </button>
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}

function TeamRowGroup({
  team,
  rank,
  mascot,
  teamPrimary,
  hasBallots,
  pct,
  avgRank,
  teamCount,
  columnCount,
  profile,
  onConferenceClick,
  showByeCutline,
  showPlayoffCutline,
  showTop25Cutline,
}: {
  team: Standing;
  rank: number;
  mascot: string;
  teamPrimary: string;
  hasBallots: boolean;
  pct: number;
  avgRank: number;
  teamCount: number;
  columnCount: number;
  profile: (typeof DIVISION_PROFILES)[Division];
  onConferenceClick: (conference: string) => void;
  showByeCutline: boolean;
  showPlayoffCutline: boolean;
  showTop25Cutline: boolean;
}) {
  const rankColor =
    rank <= profile.byeRank
      ? "text-brass font-extrabold"
      : rank <= profile.playoffRank
        ? "text-turf font-extrabold"
        : rank <= 25
          ? "text-navy font-bold"
          : "text-muted font-semibold";

  const tierStripe =
    rank <= profile.byeRank
      ? "border-l-[3px] border-l-gold"
      : rank <= profile.playoffRank
        ? "border-l-[3px] border-l-turf"
        : rank <= 25
          ? "border-l-[3px] border-l-navy"
          : "border-l-[3px] border-l-transparent";

  return (
    <>
      <tr
        className={`group border-t border-rule/75 transition-colors hover:bg-surface-hover ${tierStripe}`}
      >
        <td className="px-3 py-2.5 sm:px-4">
          <span className={`font-display text-2xl leading-none tabular-nums ${rankColor}`}>
            {rank}
          </span>
        </td>

        <td className="px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-3">
            <TeamCrest name={team.name} size="sm" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-ink">{team.name}</span>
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

        <td className="hidden px-4 py-2.5 md:table-cell">
          <button
            type="button"
            onClick={() => onConferenceClick(team.conference)}
            title={`Filter standings by ${team.conference}`}
            className="rounded transition hover:brightness-95"
          >
            <ConferenceBadge conference={team.conference} />
          </button>
        </td>

        <td className="hidden px-4 py-2.5 md:table-cell">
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
            <td className="px-3 py-2.5 text-right sm:px-4">
              <div className="inline-flex flex-col items-end gap-1">
                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                  {team.points.toLocaleString()}
                </span>
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-paper-alt ring-1 ring-black/5 sm:w-24">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(4, pct)}%`,
                      backgroundColor: teamPrimary,
                    }}
                  />
                </div>
              </div>
            </td>
            <td className="hidden px-4 py-2.5 text-right font-mono text-xs text-muted tabular-nums md:table-cell">
              #{avgRank.toFixed(1)}
            </td>
            <td className="hidden px-4 py-2.5 text-right font-mono text-xs tabular-nums sm:table-cell">
              {team.first_place_votes > 0 ? (
                <span className="inline-flex items-center gap-1 rounded border border-brass/30 bg-brass-soft px-2 py-0.5 font-bold text-brass">
                  ★ {team.first_place_votes}
                </span>
              ) : (
                <span className="text-rule">—</span>
              )}
            </td>
          </>
        ) : (
          <td className="px-3 py-2.5 text-right font-mono text-xs text-muted tabular-nums sm:px-4">
            {teamCount - rank + 1} pts
          </td>
        )}
      </tr>

      {showByeCutline ? (
        <CutlineRow columnCount={columnCount} label={profile.byeCutline} tone="brass" />
      ) : null}

      {showPlayoffCutline ? (
        <CutlineRow columnCount={columnCount} label={profile.playoffCutline} tone="turf" />
      ) : null}

      {showTop25Cutline ? (
        <CutlineRow columnCount={columnCount} label={profile.rankedCutline} tone="navy" />
      ) : null}
    </>
  );
}

function CutlineRow({
  columnCount,
  label,
  tone,
}: {
  columnCount: number;
  label: string;
  tone: "brass" | "turf" | "navy";
}) {
  const styles =
    tone === "brass"
      ? "bg-brass-soft/65 border-brass/35 text-brass"
      : tone === "turf"
        ? "bg-turf-soft/75 border-turf/35 text-turf"
        : "bg-navy-soft/75 border-navy/30 text-navy";

  return (
    <tr aria-hidden="true" className={styles}>
      <td
        colSpan={columnCount}
        className="border-y border-dashed border-current/35 px-4 py-1.5 text-center font-mono text-[11px] font-bold tracking-[0.16em] uppercase"
      >
        {label}
      </td>
    </tr>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className={className}
    >
      <circle cx="9" cy="9" r="5.75" />
      <path d="M13.5 13.5L17 17" strokeLinecap="round" />
    </svg>
  );
}
