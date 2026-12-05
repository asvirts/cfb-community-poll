import { createFileRoute } from "@tanstack/react-router";

import { DivisionBallot } from "@/components/division-ballot";
import { fetchBallot } from "@/lib/poll.functions";
import { requireVoter } from "@/lib/require-voter";
import { pageTitle } from "@/lib/standings-search";

export const Route = createFileRoute("/ballot/fcs")({
  beforeLoad: requireVoter,
  loader: () => fetchBallot({ data: "FCS" }),
  head: () => pageTitle("My FCS Ballot"),
  component: FcsBallotPage,
});

function FcsBallotPage() {
  return <DivisionBallot {...Route.useLoaderData()} division="FCS" />;
}
