import { createFileRoute } from "@tanstack/react-router";

import { DivisionBallot } from "@/components/division-ballot";
import { fetchBallot } from "@/lib/poll.functions";
import { requireVoter } from "@/lib/require-voter";

export const Route = createFileRoute("/ballot/fcs")({
  beforeLoad: requireVoter,
  loader: () => fetchBallot({ data: "FCS" }),
  component: FcsBallotPage,
});

function FcsBallotPage() {
  return <DivisionBallot {...Route.useLoaderData()} division="FCS" />;
}
