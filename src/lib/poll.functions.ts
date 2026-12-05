import { createServerFn } from "@tanstack/react-start";
import { getAuth } from "@workos/authkit-tanstack-react-start";
import { z } from "zod";

import type { SessionUser } from "@/lib/session-user";
import { BallotError, loadOrderedBallot, pollStandings, saveBallotForUser } from "@/server/poll";

const divisionSchema = z.enum(["FBS", "FCS"]);

function message(error: unknown) {
  return error instanceof Error ? error.message : "Unknown database error";
}

/** The signed-in WorkOS user, reduced to what the pages show. */
async function currentUser(): Promise<SessionUser | null> {
  const { user } = await getAuth();
  if (!user) return null;
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  return { id: user.id, name: fullName || user.email.split("@")[0] || "Voter" };
}

export const fetchSessionUser = createServerFn({ method: "GET" }).handler(currentUser);

export const fetchStandings = createServerFn({ method: "GET" })
  .validator(divisionSchema)
  .handler(async ({ data: division }) => {
    try {
      return { standings: await pollStandings(division), error: null };
    } catch (error) {
      return { standings: [], error: message(error) };
    }
  });

export const fetchBallot = createServerFn({ method: "GET" })
  .validator(divisionSchema)
  .handler(async ({ data: division }) => {
    const user = await currentUser();
    if (!user) throw new Error("Sign in to see your ballot.");
    try {
      const ballot = await loadOrderedBallot(user.id, division);
      return { ...ballot, userId: user.id, error: null };
    } catch (error) {
      return { teams: [], userId: user.id, hasExistingBallot: false, error: message(error) };
    }
  });

export const saveBallot = createServerFn({ method: "POST" })
  .validator(z.object({ division: divisionSchema, teamIds: z.array(z.number().int()) }))
  .handler(async ({ data }) => {
    const user = await currentUser();
    if (!user) return { ok: false as const, error: "Sign in to save a ballot." };
    try {
      await saveBallotForUser(user.id, data.teamIds, data.division);
      return { ok: true as const, error: null };
    } catch (error) {
      if (error instanceof BallotError) return { ok: false as const, error: error.message };
      throw error;
    }
  });
