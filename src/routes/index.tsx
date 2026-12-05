import { createFileRoute } from "@tanstack/react-router";

import { DivisionHome } from "@/components/division-home";
import { fetchStandings } from "@/lib/poll.functions";

export const Route = createFileRoute("/")({
  loader: () => fetchStandings({ data: "FBS" }),
  component: FbsPage,
});

function FbsPage() {
  const { standings, error } = Route.useLoaderData();
  return <DivisionHome division="FBS" standings={standings} error={error} />;
}
