## Stack

- TanStack Start (React) on Cloudflare Workers through `@cloudflare/vite-plugin`. File routes are in `src/routes`; `src/routeTree.gen.ts` is generated.
- Server-only code is in `src/server` (D1 through Drizzle, Better Auth, migrations). Pages reach it through server functions in `src/lib/poll.functions.ts`.
- Worker config (name, routes, D1 binding) is inline in `vite.config.ts`. There is no wrangler config file.
- Deploys happen through Cloudflare Workers Builds on pushes to `main`. Do not add a deploy workflow or run deploy commands locally.
- Local commands go through Vite+: `vp dev`, `vp check`, `vp test`, and `vp build`.
