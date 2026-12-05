# CFB Community Poll

Each signed-in fan ranks every FBS team, and can rank every FCS team on a separate board. Each poll adds its own ballots with a Borda count: first place receives one point per team in that subdivision, and last place receives 1.

The app is a [TanStack Start](https://tanstack.com/start) app on Cloudflare Workers, built with Vite+. Sign-in is [WorkOS AuthKit](https://workos.com/docs/authkit) (email and password, or a one-time email code). Teams and ballots live in Cloudflare D1, keyed by WorkOS user ID.

## Run locally

```bash
npm install
npm run dev
```

The dev server runs on `http://localhost:5173` in the Workers runtime with a local D1 database. Sign-in there uses the Staging environment of the "CFB Community Poll" WorkOS project; production uses its Production environment. The first request applies the files in `db/migrations` and loads the 2026 FBS and FCS lists.

`npm run check` formats, lints, and typechecks. `npm test` runs the ranking tests. `npm run build` then `npm run preview` serves the production build locally (sign-in there goes to the production callback, so test sign-in with `npm run dev`).

## Deploys

Cloudflare Workers Builds watches this repository. Every push to `main` builds the app and deploys it to cfbcommunity.com. Pushes to other branches upload a preview version with its own URL. Build logs are in the Cloudflare dashboard under Workers & Pages → cfb-community-poll → Deployments.

The Worker's settings (name, custom domains, D1 binding, WorkOS client IDs and callback URLs) are in `vite.config.ts`. The session cookie key is the `WORKOS_COOKIE_PASSWORD` secret on the Worker. Preview URLs can't complete sign-in, because WorkOS only allows the cfbcommunity.com callback.

## Schema changes

Edit `db/schema.ts`, then run `npm run db:generate` to write a migration to `db/migrations`. The Worker applies new migrations itself on its first request after a deploy and records them in D1's `d1_migrations` table.
