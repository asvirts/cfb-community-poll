import { createFileRoute } from "@tanstack/react-router";

import { DivisionHome } from "@/components/division-home";
import { ADSENSE_SCRIPT } from "@/lib/adsense";
import { fetchStandings } from "@/lib/poll.functions";
import { pageHead, validateStandingsSearch } from "@/lib/standings-search";

export const Route = createFileRoute("/fcs")({
  validateSearch: validateStandingsSearch,
  loader: () => fetchStandings({ data: "FCS" }),
  head: () => ({ ...pageHead("FCS Fan Poll", "/fcs"), scripts: [ADSENSE_SCRIPT] }),
  component: FcsPage,
});

function FcsPage() {
  const { standings, hasBallot, error } = Route.useLoaderData();
  return (
    <DivisionHome
      division="FCS"
      standings={standings}
      hasBallot={hasBallot}
      error={error}
      search={Route.useSearch()}
    />
  );
}
