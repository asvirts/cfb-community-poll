/** Search params the standings pages accept: a just-saved ballot, or a failed sign-in. */
export type StandingsSearch = {
  saved?: true;
  auth?: "failed";
};

export function validateStandingsSearch(search: Record<string, unknown>): StandingsSearch {
  const result: StandingsSearch = {};
  if (search.saved === true || search.saved === "true" || search.saved === 1) result.saved = true;
  if (search.auth === "failed") result.auth = "failed";
  return result;
}

export function pageTitle(title: string) {
  return { meta: [{ title: `${title} — CFB Community Poll` }] };
}
