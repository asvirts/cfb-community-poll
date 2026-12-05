import { createFileRoute } from "@tanstack/react-router";

import { DivisionHome } from "@/components/division-home";
import { fetchStandings } from "@/lib/poll.functions";

export const Route = createFileRoute("/fcs")({
  loader: () => fetchStandings({ data: "FCS" }),
  component: FcsPage,
});

function FcsPage() {
  const { standings, error } = Route.useLoaderData();
  return <DivisionHome division="FCS" standings={standings} error={error} />;
}
