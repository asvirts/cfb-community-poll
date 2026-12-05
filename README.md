# CFB Community Poll

Each signed-in fan ranks every FBS team, and can rank every FCS team on a separate board. Each poll adds its own ballots with a Borda count: first place receives one point per team in that subdivision, and last place receives 1.

The app is a [TanStack Start](https://tanstack.com/start) app on Cloudflare Workers, built with Vite+. Accounts use email and password through [Better Auth](https://better-auth.com). Teams, ballots, and accounts live in Cloudflare D1.

## Run locally

```bash
npm install
npm run dev
```

The dev server runs the app in the Workers runtime with a local D1 database. The first request applies the files in `db/migrations` and loads the 2026 FBS and FCS lists.

`npm run check` formats, lints, and typechecks. `npm test` runs the ranking tests. `npm run build` then `npm run preview` serves the production build locally.

## Deploys

Cloudflare Workers Builds watches this repository. Every push to `main` builds the app and deploys it to cfbcommunity.com. Pushes to other branches upload a preview version with its own URL. Build logs are in the Cloudflare dashboard under Workers & Pages → cfb-community-poll → Deployments.

The Worker's settings (name, custom domains, D1 binding) are in `vite.config.ts`. The auth secret is the `BETTER_AUTH_SECRET` secret on the Worker.

## Schema changes

Edit `db/schema.ts`, then run `npm run db:generate` to write a migration to `db/migrations`. The Worker applies new migrations itself on its first request after a deploy and records them in D1's `d1_migrations` table.
