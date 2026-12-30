import { createFileRoute } from "@tanstack/react-router";

import { DivisionHome } from "@/components/division-home";
import { ADSENSE_SCRIPT } from "@/lib/adsense";
import { fetchStandings } from "@/lib/poll.functions";
import { pageHead, validateStandingsSearch } from "@/lib/standings-search";

export const Route = createFileRoute("/")({
  validateSearch: validateStandingsSearch,
  loader: () => fetchStandings({ data: "FBS" }),
  head: () => ({ ...pageHead("FBS Fan Poll", "/"), scripts: [ADSENSE_SCRIPT] }),
  component: FbsPage,
});

function FbsPage() {
  const { standings, hasBallot, error } = Route.useLoaderData();
  return (
    <DivisionHome
      division="FBS"
      standings={standings}
      hasBallot={hasBallot}
      error={error}
      search={Route.useSearch()}
    />
  );
}
