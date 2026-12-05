import { createFileRoute } from "@tanstack/react-router";

import { DivisionBallot } from "@/components/division-ballot";
import { fetchBallot } from "@/lib/poll.functions";
import { requireVoter } from "@/lib/require-voter";
import { pageTitle } from "@/lib/standings-search";

export const Route = createFileRoute("/ballot/")({
  beforeLoad: requireVoter,
  loader: () => fetchBallot({ data: "FBS" }),
  head: () => pageTitle("My FBS Ballot"),
  component: FbsBallotPage,
});

function FbsBallotPage() {
  return <DivisionBallot {...Route.useLoaderData()} division="FBS" />;
}
