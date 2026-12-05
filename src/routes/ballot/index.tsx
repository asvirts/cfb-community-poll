import { createFileRoute } from "@tanstack/react-router";

import { DivisionBallot } from "@/components/division-ballot";
import { fetchBallot } from "@/lib/poll.functions";
import { requireVoter } from "@/lib/require-voter";

export const Route = createFileRoute("/ballot/")({
  beforeLoad: requireVoter,
  loader: () => fetchBallot({ data: "FBS" }),
  component: FbsBallotPage,
});

function FbsBallotPage() {
  return <DivisionBallot {...Route.useLoaderData()} division="FBS" />;
}
