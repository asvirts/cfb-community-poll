import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useBlocker, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

import {
  ApComparisonBadge,
  ConferenceBadge,
  RankTierPill,
  TeamCrest,
} from "@/components/team-visuals";
import { DIVISION_PROFILES, type Division } from "@/lib/division";
import { startingOrder, type Team } from "@/lib/poll";
import { saveBallot } from "@/lib/poll.functions";
import { getTeamStyle } from "@/lib/team-meta";

type TierSlice = "all" | "top25" | "26-50" | "51-100" | "101-end";

const HISTORY_LIMIT = 100;
const LEAVE_WARNING =
  "Your ballot has unsaved changes. They stay on this device, but they don't count until you save. Leave anyway?";

type Draft = { teamIds: number[]; savedAt: string };

function draftKey(division: Division, userId: string) {
  return `cfb-poll:ballot-draft:${division}:${userId}`;
}

/** A stored draft, if it still lists exactly the teams on the ballot. */
function readDraft(key: string, teams: Team[]): { order: Team[]; savedAt: string } | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft;
    if (!Array.isArray(draft.teamIds) || draft.teamIds.length !== teams.length) return null;
    const byId = new Map(teams.map((team) => [team.id, team]));
    const order = draft.teamIds.map((id) => byId.get(id));
    if (order.some((team) => team === undefined)) return null;
    if (new Set(draft.teamIds).size !== teams.length) return null;
    return { order: order as Team[], savedAt: draft.savedAt };
  } catch {
    return null;
  }
}

const subscribeToNothing = () => () => {};
const isBrowser = () => true;
const isServer = () => false;

function sameOrder(a: Team[], b: Team[]) {
  return a.length === b.length && a.every((team, index) => team.id === b[index].id);
}

export function BallotEditor({
  teams,
  userId,
  division,
  hasExistingBallot = false,
}: {
  teams: Team[];
  userId: string;
  division: Division;
  hasExistingBallot?: boolean;
}) {
  const profile = DIVISION_PROFILES[division];
  const navigate = useNavigate();
  const router = useRouter();
  const storageKey = draftKey(division, userId);

  const [order, setOrder] = useState(teams);
  const [history, setHistory] = useState<Team[][]>([]);
  const [draftReady, setDraftReady] = useState(false);
  const [restoredAt, setRestoredAt] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [conference, setConference] = useState("");
  const [tierSlice, setTierSlice] = useState<TierSlice>("all");
  const [error, setError] = useState<{ message: string; signedOut: boolean } | null>(null);
  const [pending, setPending] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const leavingOnPurpose = useRef(false);

  const isDirty = !sameOrder(order, teams);

  // Bring back unsaved changes from an earlier visit (or from before a sign-in), once the
  // page is running in the browser, where the draft lives.
  const inBrowser = useSyncExternalStore(subscribeToNothing, isBrowser, isServer);
  if (inBrowser && !draftReady) {
    setDraftReady(true);
    const draft = readDraft(storageKey, teams);
    if (draft && !sameOrder(draft.order, teams)) {
      setOrder(draft.order);
      setRestoredAt(draft.savedAt);
    }
  }

  // Keep unsaved changes on this device until they are saved or discarded.
  useEffect(() => {
    if (!draftReady) return;
    try {
      if (isDirty) {
        const draft: Draft = {
          teamIds: order.map((team) => team.id),
          savedAt: new Date().toISOString(),
        };
        window.localStorage.setItem(storageKey, JSON.stringify(draft));
      } else {
        window.localStorage.removeItem(storageKey);
      }
    } catch {
      // Private browsing or a full quota: the ballot still works, just without a draft.
    }
  }, [draftReady, isDirty, order, storageKey]);

  useBlocker({
    shouldBlockFn: () => isDirty && !leavingOnPurpose.current && !window.confirm(LEAVE_WARNING),
    enableBeforeUnload: () => isDirty && !leavingOnPurpose.current,
  });

  // Keyboard Undo (Cmd+Z / Ctrl+Z) when focus is not inside a text input
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.key.toLowerCase() !== "z") {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (history.length === 0) return;
      event.preventDefault();
      const previous = history.at(-1);
      if (!previous) return;
      setHistory((past) => past.slice(0, -1));
      setOrder(previous);
      setAnnouncement("Undid the last change.");
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [history]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const conferences = useMemo(
    () => [...new Set(order.map((team) => team.conference))].sort(),
    [order],
  );

  const rankById = useMemo(
    () => new Map(order.map((team, index) => [team.id, index + 1])),
    [order],
  );

  const needle = query.trim().toLowerCase();
  const visible = useMemo(() => {
    return order.filter((team) => {
      const rank = rankById.get(team.id) ?? 999;
      if (tierSlice === "top25" && rank > 25) return false;
      if (tierSlice === "26-50" && (rank < 26 || rank > 50)) return false;
      if (tierSlice === "51-100" && (rank < 51 || rank > 100)) return false;
      if (tierSlice === "101-end" && rank < 101) return false;

      if (conference !== "" && team.conference !== conference) return false;

      if (needle !== "") {
        const style = getTeamStyle(team.name);
        const matchesQuery =
          team.name.toLowerCase().includes(needle) ||
          team.conference.toLowerCase().includes(needle) ||
          style.mascot.toLowerCase().includes(needle) ||
          style.abbrev.toLowerCase().includes(needle);
        if (!matchesQuery) return false;
      }

      return true;
    });
  }, [order, rankById, tierSlice, conference, needle]);

  /** Every edit goes through here, so Undo can step back through it. */
  function change(next: Team[]) {
    if (sameOrder(next, order)) return;
    setHistory((past) => [...past.slice(-(HISTORY_LIMIT - 1)), order]);
    setOrder(next);
    setRestoredAt(null);
  }

  function teamName(id: UniqueIdentifier) {
    return order.find((team) => String(team.id) === String(id))?.name ?? "Team";
  }

  function rankOf(id: UniqueIdentifier) {
    return order.findIndex((team) => String(team.id) === String(id)) + 1;
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${teamName(active.id)}, ranked ${rankOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over
        ? `${teamName(active.id)} is over rank ${rankOf(over.id)}, ${teamName(over.id)}.`
        : `${teamName(active.id)} is not over a ranking spot.`,
    onDragEnd: ({ active, over }) =>
      over
        ? `Dropped ${teamName(active.id)} at rank ${rankOf(over.id)}.`
        : `Dropped ${teamName(active.id)}. Its rank did not change.`,
    onDragCancel: ({ active }) =>
      `Cancelled. ${teamName(active.id)} stays at rank ${rankOf(active.id)}.`,
  };

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const visibleIds = new Set(visible.map((team) => team.id));
    const shown = order.filter((team) => visibleIds.has(team.id));
    const oldIndex = shown.findIndex((team) => String(team.id) === String(active.id));
    const newIndex = shown.findIndex((team) => String(team.id) === String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;

    const nextShown = arrayMove(shown, oldIndex, newIndex);
    let cursor = 0;
    change(order.map((team) => (visibleIds.has(team.id) ? nextShown[cursor++] : team)));
  }

  function moveToRank(teamId: number, rank: number) {
    const current = order.findIndex((team) => team.id === teamId);
    if (current < 0) return;
    const next = order.slice();
    const [team] = next.splice(current, 1);
    const target = Math.min(Math.max(rank, 1), next.length + 1) - 1;
    next.splice(target, 0, team);
    change(next);
    if (target !== current) setAnnouncement(`Moved ${team.name} to rank ${target + 1}.`);
  }

  function undo() {
    const previous = history.at(-1);
    if (!previous) return;
    setHistory((past) => past.slice(0, -1));
    setOrder(previous);
    setAnnouncement("Undid the last change.");
  }

  function startOverFromSeed() {
    change(startingOrder(order, profile.seed));
    setAnnouncement(`Ballot reset to the ${profile.pollTitle} order. Undo brings your order back.`);
  }

  function discardChanges() {
    change(teams);
    setAnnouncement(
      hasExistingBallot ? "Back to your saved ballot." : "Back to the starting order.",
    );
  }

  async function onSave() {
    setError(null);
    setPending(true);
    try {
      const teamIds = order.map((team) => team.id);
      const result = await saveBallot({ data: { division, teamIds } });
      if (!result.ok) {
        setError({ message: result.error, signedOut: result.signedOut });
        return;
      }
      leavingOnPurpose.current = true;
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Nothing stored to clear.
      }
      // Drop any standings preloaded before this save, so the next page shows this ballot.
      router.clearCache();
      await navigate({ to: profile.standingsHref, search: { saved: true } });
    } catch (caught) {
      leavingOnPurpose.current = false;
      setError({
        message: caught instanceof Error ? caught.message : "Could not save the ballot.",
        signedOut: false,
      });
    } finally {
      setPending(false);
    }
  }

  const topPick = order[0];
  const nextThree = order.slice(1, 4);
  const status = isDirty
    ? { label: "Unsaved changes — save to count them.", tone: "amber" as const }
    : hasExistingBallot
      ? { label: "Saved and counted in the poll", tone: "green" as const }
      : { label: `Not submitted yet. ${profile.savedSeed}.`, tone: "amber" as const };

  return (
    <div className="flex flex-col gap-5">
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {restoredAt ? (
        <output className="flex flex-col justify-between gap-2 rounded-lg border border-navy/30 bg-navy-soft px-4 py-3 text-sm text-navy sm:flex-row sm:items-center">
          <span>
            Restored unsaved changes from{" "}
            {new Date(restoredAt).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
            . Save to count them.
          </span>
          <button
            type="button"
            onClick={() => {
              discardChanges();
              setRestoredAt(null);
            }}
            className="shrink-0 rounded border border-navy/30 bg-surface px-3 py-1 font-display text-xs font-bold tracking-wider text-navy uppercase transition hover:border-navy"
          >
            Discard them
          </button>
        </output>
      ) : null}

      {/* Broadsheet ballot telemetry rail */}
      <div className="grid grid-cols-1 divide-y divide-rule border-y-2 border-ink bg-surface md:grid-cols-3 md:divide-x md:divide-y-0">
        {/* Live Top 4 preview */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold tracking-widest text-brass uppercase">
              Your #1 ({order.length} pts)
            </p>
            <p className="mt-0.5 truncate font-serif text-xl leading-tight font-bold text-ink">
              {topPick?.name ?? "—"}
            </p>
            {nextThree.length > 0 ? (
              <div className="mt-1.5 flex items-center gap-1.5">
                <span className="font-mono text-[10px] text-muted uppercase">Top 4:</span>
                {nextThree.map((team, idx) => (
                  <span
                    key={team.id}
                    title={`#${idx + 2} ${team.name}`}
                    className="inline-flex items-center gap-1"
                  >
                    <TeamCrest name={team.name} size="xs" />
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          {topPick ? <TeamCrest name={topPick.name} size="md" /> : null}
        </div>

        {/* Ballot status */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div>
            <p className="font-mono text-[10px] font-semibold tracking-widest text-muted uppercase">
              Ballot Status
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">{status.label}</p>
          </div>
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              status.tone === "green"
                ? "bg-turf shadow-[0_0_0_4px_rgba(22,91,51,0.16)]"
                : "bg-gold shadow-[0_0_0_4px_rgba(222,176,67,0.22)]"
            }`}
          />
        </div>

        {/* Reset controls */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <p className="font-mono text-[10px] font-semibold tracking-widest text-muted uppercase">
            Start Over
          </p>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {isDirty ? (
              <button
                type="button"
                onClick={discardChanges}
                className="rounded border border-rule bg-paper px-2.5 py-1.5 font-display text-xs font-bold tracking-wider text-ink uppercase transition hover:border-ink"
              >
                {hasExistingBallot ? "Back to saved" : "Discard changes"}
              </button>
            ) : null}
            <button
              type="button"
              onClick={startOverFromSeed}
              className="rounded border border-rule bg-paper px-2.5 py-1.5 font-display text-xs font-bold tracking-wider text-muted uppercase transition hover:border-ink hover:text-ink"
            >
              {profile.seedButton} order
            </button>
          </div>
        </div>
      </div>

      {/* Sticky stadium-ink command deck */}
      <div
        className={`sticky top-0 z-20 flex flex-col gap-2.5 rounded-lg border bg-stadium p-3 text-cream shadow-lg sm:top-[calc(var(--site-header-h,5.75rem)+0.5rem)] sm:p-4 ${
          isDirty ? "border-gold/70" : "border-stadium-line"
        }`}
      >
        <div className="flex items-end gap-2">
          <label className="flex min-w-0 flex-1 flex-col gap-1 font-mono text-[10px] font-semibold tracking-widest text-cream/65 uppercase">
            <span className="sr-only sm:not-sr-only">Find a team</span>
            <div className="relative">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search team, mascot, or conference…"
                className="w-full rounded-md border border-stadium-line bg-stadium-elevated px-3 py-2 pr-8 font-sans text-sm font-normal text-cream normal-case transition outline-none placeholder:text-cream/45 focus:border-gold"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded px-1 text-base leading-none text-cream/60 hover:text-cream"
                >
                  ×
                </button>
              ) : null}
            </div>
          </label>

          <label className="hidden flex-col gap-1 font-mono text-[10px] font-semibold tracking-widest text-cream/65 uppercase sm:flex">
            Conference
            <select
              value={conference}
              onChange={(event) => setConference(event.target.value)}
              className="rounded-md border border-stadium-line bg-stadium-elevated px-3 py-2 font-sans text-sm font-normal text-cream normal-case transition outline-none focus:border-gold"
            >
              <option value="">All conferences</option>
              {conferences.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={undo}
            disabled={history.length === 0}
            title="Undo last move (Ctrl/Cmd+Z)"
            className="rounded-md border border-stadium-line bg-stadium-elevated px-3 py-2 font-display text-sm font-bold tracking-wider whitespace-nowrap text-cream uppercase transition hover:border-gold hover:text-gold disabled:opacity-35 disabled:hover:border-stadium-line disabled:hover:text-cream"
          >
            Undo{history.length > 0 ? ` (${history.length})` : ""}
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 font-display text-sm font-extrabold tracking-wider whitespace-nowrap text-stadium uppercase shadow-sm transition hover:bg-gold-bright disabled:opacity-60 sm:px-5 sm:text-base"
          >
            {isDirty && !pending ? (
              <span className="h-2 w-2 rounded-full bg-stadium" aria-hidden="true" />
            ) : null}
            {pending ? "Saving…" : hasExistingBallot ? "Save ballot" : "Submit ballot"}
          </button>
        </div>

        {/* Conference (phones) and rank range filters */}
        <div className="flex flex-col gap-2 border-t border-stadium-line pt-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <select
              value={conference}
              onChange={(event) => setConference(event.target.value)}
              aria-label="Conference"
              className="shrink-0 rounded border border-stadium-line bg-stadium-elevated px-2 py-1 text-xs text-cream outline-none focus:border-gold sm:hidden"
            >
              <option value="">All conf.</option>
              {conferences.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            {(
              [
                { id: "all", label: `All ${order.length}` },
                { id: "top25", label: "Top 25" },
                { id: "26-50", label: "#26–50" },
                { id: "51-100", label: "#51–100" },
                { id: "101-end", label: `#101–${order.length}` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={tierSlice === tab.id}
                onClick={() => setTierSlice(tab.id)}
                className={`shrink-0 rounded px-2.5 py-1 font-display text-xs font-bold tracking-wider uppercase transition ${
                  tierSlice === tab.id
                    ? "bg-gold text-stadium"
                    : "bg-stadium-elevated text-cream/70 hover:text-cream"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="hidden font-mono text-[11px] text-cream/65 sm:block">
            Showing {visible.length} of {order.length} · Drag, type a rank, or nudge ▲▼
          </p>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-md border border-gold/50 bg-gold/15 px-3 py-2 text-sm font-medium text-gold"
          >
            {error.message}{" "}
            {error.signedOut ? (
              <a
                href={`/api/auth/sign-in?returnPathname=${encodeURIComponent(profile.ballotHref)}`}
                onClick={() => {
                  leavingOnPurpose.current = true;
                }}
                className="font-bold underline underline-offset-2"
              >
                Sign in again
              </a>
            ) : null}
          </p>
        ) : null}
      </div>

      {/* Sortable ballot list */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              "To pick up a team, press space or enter. Use the arrow keys to move it, space or enter to drop it, or escape to cancel.",
          },
        }}
      >
        <SortableContext
          items={visible.map((team) => String(team.id))}
          strategy={verticalListSortingStrategy}
        >
          <ol className="flex flex-col gap-1.5">
            {visible.map((team) => (
              <SortableTeam
                key={team.id}
                team={team}
                rank={rankById.get(team.id) ?? 0}
                teamCount={order.length}
                division={division}
                onMove={moveToRank}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-rule bg-surface py-12 text-center">
          <p className="font-serif text-lg font-bold text-ink">No teams match that filter.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setConference("");
              setTierSlice("all");
            }}
            className="mt-1 rounded-md bg-stadium px-4 py-1.5 font-display text-xs font-bold tracking-wider text-cream uppercase transition hover:bg-ink-soft"
          >
            Show all teams
          </button>
        </div>
      ) : null}
    </div>
  );
}

function SortableTeam({
  team,
  rank,
  teamCount,
  division,
  onMove,
}: {
  team: Team;
  rank: number;
  teamCount: number;
  division: Division;
  onMove: (teamId: number, rank: number) => void;
}) {
  const profile = DIVISION_PROFILES[division];
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: String(team.id),
  });
  const rowRef = useRef<HTMLLIElement | null>(null);

  // The rank box is controlled so it keeps focus (and its DOM node) when the row moves.
  const [rankText, setRankText] = useState(String(rank));
  const [shownRank, setShownRank] = useState(rank);
  if (shownRank !== rank) {
    setShownRank(rank);
    setRankText(String(rank));
  }

  function commit(scrollToRow: boolean) {
    const next = Number(rankText);
    if (!Number.isInteger(next) || next === rank) {
      setRankText(String(rank));
      return;
    }
    flushSync(() => onMove(team.id, next));
    const row = rowRef.current;
    if (scrollToRow && row?.isConnected) row.scrollIntoView({ block: "center" });
  }

  /** Moves one spot, then scrolls so this row stays under the pointer for the next click. */
  function nudge(delta: number) {
    const row = rowRef.current;
    const before = row?.getBoundingClientRect().top ?? 0;
    flushSync(() => onMove(team.id, rank + delta));
    if (!row?.isConnected) return;
    const shift = row.getBoundingClientRect().top - before;
    if (shift !== 0) window.scrollBy({ top: shift, behavior: "instant" });
  }

  const style = getTeamStyle(team.name);
  const pointsValue = Math.max(1, teamCount - rank + 1);

  const tierAccent = isDragging
    ? "border-ink bg-surface shadow-2xl ring-2 ring-gold z-20"
    : rank <= profile.byeRank
      ? "border-rule border-l-[3px] border-l-gold bg-surface hover:border-ink/40 hover:bg-surface-hover"
      : rank <= profile.playoffRank
        ? "border-rule border-l-[3px] border-l-turf bg-surface hover:border-ink/40 hover:bg-surface-hover"
        : rank <= 25
          ? "border-rule border-l-[3px] border-l-navy bg-surface hover:border-ink/40 hover:bg-surface-hover"
          : "border-rule border-l-[3px] border-l-transparent bg-surface hover:border-ink/35 hover:bg-surface-hover";

  const rankTextTone =
    rank <= profile.byeRank
      ? "text-brass"
      : rank <= profile.playoffRank
        ? "text-turf"
        : rank <= 25
          ? "text-navy"
          : "text-ink";

  return (
    <li
      ref={(node) => {
        setNodeRef(node);
        rowRef.current = node;
      }}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center justify-between gap-2 rounded-md border px-2 py-2 transition-colors sm:gap-3 sm:px-3 sm:py-2.5 ${tierAccent}`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="cursor-grab touch-none rounded border border-transparent p-1.5 text-muted transition hover:border-rule hover:bg-paper hover:text-ink active:cursor-grabbing sm:p-2"
          aria-label={`Drag to reorder ${team.name}`}
          {...attributes}
          {...listeners}
        >
          <GripIcon />
        </button>

        <label className="sr-only" htmlFor={`rank-${team.id}`}>
          Rank for {team.name}
        </label>
        <input
          id={`rank-${team.id}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          enterKeyHint="done"
          value={rankText}
          onChange={(event) => setRankText(event.target.value.replace(/\D/g, ""))}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={() => commit(false)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commit(true);
            } else if (event.key === "Escape") {
              setRankText(String(rank));
            }
          }}
          className={`w-12 shrink-0 rounded border border-rule bg-paper px-1 py-1 text-center font-display text-xl font-extrabold tabular-nums transition outline-none focus:border-ink focus:bg-surface sm:w-14 sm:px-2 ${rankTextTone}`}
        />

        <TeamCrest name={team.name} size="sm" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <p className="truncate font-semibold text-ink">{team.name}</p>
            <RankTierPill
              rank={rank}
              byeRank={profile.byeRank}
              playoffRank={profile.playoffRank}
              byeLabel={profile.tierBye}
              fieldLabel={profile.tierField}
            />
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
            <span className="hidden sm:inline">{style.mascot}</span>
            <span className="hidden text-rule sm:inline">·</span>
            <span>{team.conference}</span>
          </div>
        </div>
      </div>

      {/* Right side: metadata and one-spot nudge buttons */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 md:flex">
          <ConferenceBadge conference={team.conference} />
          <ApComparisonBadge
            teamName={team.name}
            communityRank={rank}
            hasBallots={true}
            pollShort={profile.pollShort}
            pollTitle={profile.pollTitle}
            seed={profile.seed}
          />
        </div>

        <span className="hidden w-16 text-right font-mono text-xs text-muted tabular-nums sm:inline-block">
          {pointsValue} {pointsValue === 1 ? "pt" : "pts"}
        </span>

        <div className="flex flex-col items-center rounded border border-rule bg-paper p-0.5 sm:flex-row sm:gap-0.5">
          <button
            type="button"
            disabled={rank <= 1}
            onClick={() => nudge(-1)}
            title={`Move ${team.name} up one spot`}
            aria-label={`Move ${team.name} up`}
            className="rounded px-2 py-0.5 font-mono text-xs text-ink-soft transition hover:bg-surface hover:text-ink disabled:opacity-30 sm:px-1.5 sm:py-1"
          >
            ▲
          </button>
          <button
            type="button"
            disabled={rank >= teamCount}
            onClick={() => nudge(1)}
            title={`Move ${team.name} down one spot`}
            aria-label={`Move ${team.name} down`}
            className="rounded px-2 py-0.5 font-mono text-xs text-ink-soft transition hover:bg-surface hover:text-ink disabled:opacity-30 sm:px-1.5 sm:py-1"
          >
            ▼
          </button>
        </div>
      </div>
    </li>
  );
}

function GripIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <circle cx="5" cy="3" r="1.2" />
      <circle cx="11" cy="3" r="1.2" />
      <circle cx="5" cy="8" r="1.2" />
      <circle cx="11" cy="8" r="1.2" />
      <circle cx="5" cy="13" r="1.2" />
      <circle cx="11" cy="13" r="1.2" />
    </svg>
  );
}
